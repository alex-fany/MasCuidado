const { test } = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { createSecurityController } = require('../src/controllers/securityController');
const { createVerifyToken } = require('../src/middlewares/sessionAuth');
const { validatePasswordChange } = require('../src/services/passwordPolicy');
const { createSecurityRateLimit } = require('../src/services/securityRateLimit');

const secret = 'synthetic-security-tests-only';
const currentPassword = 'actual segura de prueba';
const newPassword = 'nueva frase larga de prueba';
const response = () => ({ statusCode: 200, headers: {}, status(code) { this.statusCode = code; return this; },
  json(body) { this.body = body; return this; }, set(key, value) { this.headers[key] = value; return this; } });

async function harness(extra = {}) {
  const originalHash = await bcrypt.hash(currentPassword, 4);
  const user = { id: 'ana', password: originalHash, googleId: null, googleRefreshToken: 'no-tocar',
    estado: 'Activo', emailVerificado: true, sessionVersion: 0, reset_token: 'anterior', reset_token_exp: new Date(), ...extra };
  const writes = [];
  const db = { Usuario: {
    findUnique: async ({ where }) => where.id === user.id ? { ...user } : null,
    updateMany: async query => {
      writes.push(query);
      if (Object.entries(query.where).some(([key, value]) => user[key] !== value)) return { count: 0 };
      for (const [key, value] of Object.entries(query.data)) user[key] = value?.increment ? user[key] + value.increment : value;
      return { count: 1 };
    },
  } };
  const controller = createSecurityController({ db, bcrypt, consumeAttempt: () => 0 });
  const call = async (method, body = {}, identity = { id: 'ana', sv: 0 }) => {
    const res = response(); await controller[method]({ user: identity, body }, res); return res;
  };
  return { db, user, writes, call, originalHash };
}

test('consulta de seguridad no expone hashes, tokens ni identificadores de Google', async () => {
  const h = await harness({ googleId: 'identificador-privado' });
  const res = await h.call('get');
  assert.deepEqual(res.body, { hasPassword: true, googleLinked: true, emailVerified: true });
  assert.ok(!JSON.stringify(res.body).includes(h.originalHash));
});

test('cambiar contraseña invalida sesiones y recuperación, conservando la conexión Google', async () => {
  const h = await harness({ googleId: 'google-ana' });
  const res = await h.call('changePassword', { currentPassword, newPassword, confirmPassword: newPassword });
  assert.equal(res.body.code, 'PASSWORD_CHANGED');
  assert.ok(await bcrypt.compare(newPassword, h.user.password));
  assert.ok(!await bcrypt.compare(currentPassword, h.user.password));
  assert.equal(h.user.reset_token, null);
  assert.equal(h.user.reset_token_exp, null);
  assert.equal(h.user.sessionVersion, 1);
  assert.equal(h.user.googleId, 'google-ana');
  assert.equal(h.user.googleRefreshToken, 'no-tocar');
  assert.equal(h.writes[0].where.password, h.originalHash);
  assert.deepEqual(Object.keys(res.body).sort(), ['code', 'success']);
});

test('contraseña actual incorrecta, nueva idéntica o confirmación incorrecta no modifican datos', async () => {
  const h = await harness();
  for (const [body, field] of [
    [{ currentPassword: 'incorrecta', newPassword, confirmPassword: newPassword }, 'currentPassword'],
    [{ currentPassword, newPassword: currentPassword, confirmPassword: currentPassword }, 'newPassword'],
    [{ currentPassword, newPassword, confirmPassword: 'diferente' }, 'confirmPassword'],
  ]) {
    const res = await h.call('changePassword', body);
    assert.equal(res.statusCode, 400); assert.equal(res.body.field, field);
  }
  assert.equal(h.writes.length, 0);
});

test('Google exclusivo no obtiene una contraseña local mediante este endpoint', async () => {
  const h = await harness({ password: null, googleId: 'google-ana' });
  const res = await h.call('changePassword', { currentPassword, newPassword, confirmPassword: newPassword });
  assert.equal(res.statusCode, 409); assert.equal(res.body.code, 'GOOGLE_MANAGED');
  assert.equal(h.writes.length, 0);
});

test('la identidad proviene de la sesión y se rechazan campos ajenos', async () => {
  const h = await harness();
  for (const method of ['get', 'changePassword', 'logoutAll']) assert.equal((await h.call(method, {}, null)).statusCode, 401);
  assert.equal((await h.call('changePassword', { currentPassword, newPassword, confirmPassword: newPassword, userId: 'bea' })).statusCode, 400);
  assert.equal((await h.call('logoutAll', { userId: 'bea' })).statusCode, 400);
  assert.equal((await h.call('logoutAll', {}, { id: 'bea', sv: 0 })).statusCode, 401);
  assert.equal(h.user.sessionVersion, 0);
});

test('cuentas inactivas y cambios concurrentes impiden guardar', async () => {
  const h = await harness({ estado: 'Inactivo' });
  assert.equal((await h.call('get')).statusCode, 401);
  assert.equal((await h.call('changePassword', { currentPassword, newPassword, confirmPassword: newPassword })).statusCode, 401);
  const concurrent = await harness({ sessionVersion: 1 });
  assert.equal((await concurrent.call('changePassword', { currentPassword, newPassword, confirmPassword: newPassword })).body.code, 'ACCOUNT_CHANGED');
  assert.equal(concurrent.user.password, concurrent.originalHash);
});

test('cerrar todas las sesiones funciona para cuentas locales y Google sin desconectar Calendar', async () => {
  for (const extra of [{}, { password: null, googleId: 'google-ana' }]) {
    const h = await harness(extra);
    const res = await h.call('logoutAll');
    assert.equal(res.body.code, 'SESSIONS_REVOKED');
    assert.equal(h.user.sessionVersion, 1);
    assert.equal(h.user.googleRefreshToken, 'no-tocar');
  }
});

test('varios clientes y tokens antiguos pierden acceso tras revocar, sin afectar a otras cuentas', async () => {
  const h = await harness();
  const originalFind = h.db.Usuario.findUnique;
  h.db.Usuario.findUnique = async query => query.where.id === 'bea'
    ? { id: 'bea', estado: 'Activo', sessionVersion: 0 } : originalFind(query);
  const verify = createVerifyToken({ db: h.db, secret: () => secret });
  const token = jwt.sign({ id: 'ana', sv: 0 }, secret);
  const legacy = jwt.sign({ id: 'ana' }, secret);
  const otherAccount = jwt.sign({ id: 'bea', sv: 0 }, secret);
  const accepted = async tokenValue => {
    let next = false; const res = response();
    await verify({ headers: { authorization: `Bearer ${tokenValue}` } }, res, () => { next = true; });
    return { next, res };
  };
  assert.ok((await accepted(token)).next);
  assert.ok((await accepted(legacy)).next);
  await h.call('logoutAll');
  for (const value of [token, legacy]) assert.equal((await accepted(value)).res.statusCode, 401);
  assert.ok((await accepted(otherAccount)).next);
  assert.ok((await accepted(jwt.sign({ id: 'ana', sv: 1 }, secret))).next);
});

test('JWT inválidos o expirados se rechazan y los fallos de base de datos no abren el acceso', async () => {
  const h = await harness();
  const verify = createVerifyToken({ db: h.db, secret: () => secret });
  for (const value of ['incorrecto', jwt.sign({ id: 'ana', sv: -1 }, secret), jwt.sign({ id: 'ana' }, secret, { expiresIn: -1 })]) {
    const res = response(); await verify({ headers: { authorization: `Bearer ${value}` } }, res, () => assert.fail());
    assert.equal(res.statusCode, 401);
  }
  h.db.Usuario.findUnique = async () => { throw new Error('credencial interna'); };
  const res = response(); await verify({ headers: { authorization: `Bearer ${jwt.sign({ id: 'ana' }, secret)}` } }, res, () => assert.fail());
  assert.equal(res.statusCode, 503);
  assert.ok(!JSON.stringify(res.body).includes('credencial'));
});

test('la política rechaza tipos, campos extra y entradas que bcrypt truncaría', () => {
  const good = { currentPassword, newPassword, confirmPassword: newPassword };
  assert.equal(validatePasswordChange(good), null);
  assert.equal(validatePasswordChange({ ...good, newPassword: 'Nueva123', confirmPassword: 'Nueva123' }), null);
  for (const body of [null, [], 'valor', { ...good, userId: 'ajeno' }]) assert.ok(validatePasswordChange(body));
  for (const password of ['a'.repeat(7), ' '.repeat(8), 'é'.repeat(37), 'a'.repeat(73), 'válida pero con\0null']) {
    assert.ok(validatePasswordChange({ ...good, newPassword: password, confirmPassword: password }));
  }
  assert.equal(validatePasswordChange({ ...good, newPassword: 'a'.repeat(72), confirmPassword: 'a'.repeat(72) }), null);
});

test('el límite de intentos es independiente por cuenta, vence y se aplica antes de consultar contraseñas', async () => {
  let time = 100; const limiter = createSecurityRateLimit({ now: () => time, max: 2, windowMs: 1000 });
  assert.equal(limiter('ana'), 0); assert.equal(limiter('ana'), 0); assert.ok(limiter('ana') > 0);
  assert.equal(limiter('bea'), 0); time += 1000; assert.equal(limiter('ana'), 0);
  const controller = createSecurityController({ db: {}, bcrypt, consumeAttempt: () => 30 });
  const res = response(); await controller.changePassword({ user: { id: 'ana' }, body: { currentPassword, newPassword, confirmPassword: newPassword } }, res);
  assert.equal(res.statusCode, 429); assert.equal(res.headers['Retry-After'], '30');
});

function authHarness(user, count = 1) {
  const vm = require('node:vm');
  const fs = require('node:fs');
  const path = require('node:path');
  const writes = [];
  const handlers = {};
  const context = { exports: handlers, Buffer, console: { error() {}, log() {} }, process: { env: { JWT_SECRET: secret, GOOGLE_CLIENT_ID: 'synthetic-google-client' } },
    require(name) {
      if (name === '../services/legalAcceptance') return require('../src/services/legalAcceptance');
      if (name === '../config/prisma') return { Usuario: {
        findUnique: async () => user, findFirst: async () => user,
        updateMany: async query => { writes.push(query); return { count }; },
      } };
      if (name === 'bcryptjs') return bcrypt;
      if (name === 'jsonwebtoken') return jwt;
      if (name === 'crypto') return require('node:crypto');
      if (name === '../services/mailService') return {};
      if (name === 'google-auth-library') return { OAuth2Client: class {
        async verifyIdToken() { return { getPayload: () => ({ sub: user.googleId, email: user.correo, name: 'Prueba' }) }; }
      } };
      throw Error('Dependencia no simulada');
    },
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/controllers/authController.js'), 'utf8'), context);
  return { handlers, writes };
}

test('los inicios de sesión local y Google emiten la versión actual de sesión', async () => {
  const h = await harness({ sessionVersion: 7, googleId: 'google-ana', correo: 'synthetic@example.invalid' });
  const auth = authHarness(h.user);
  for (const [operation, body] of [['login', { email: h.user.correo, password: currentPassword }], ['googleLogin', { idToken: 'synthetic-google-token' }]]) {
    const res = response(); await auth.handlers[operation]({ body }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(jwt.verify(res.body.token, secret).sv, 7);
  }
});

test('la recuperación de contraseña revoca sesiones y rechaza filtros arbitrarios o tokens utilizados', async () => {
  const token = 'a'.repeat(64);
  const user = { id: 'ana', reset_token_exp: new Date(Date.now() + 60000) };
  for (const input of [null, { not: null }, ['a']]) {
    const auth = authHarness(user); const res = response();
    await auth.handlers.resetPassword({ body: { token: input, newPassword } }, res);
    assert.equal(res.statusCode, 400); assert.equal(auth.writes.length, 0);
  }
  const auth = authHarness(user); const res = response();
  await auth.handlers.resetPassword({ body: { token, newPassword } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(auth.writes[0].where.reset_token, token);
  assert.equal(auth.writes[0].data.sessionVersion.increment, 1);
  const race = authHarness(user, 0); const failed = response();
  await race.handlers.resetPassword({ body: { token, newPassword } }, failed);
  assert.equal(failed.statusCode, 400);
});
