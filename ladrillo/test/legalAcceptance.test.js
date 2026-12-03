const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { LEGAL_VERSION, hasLegalAcceptance, legalAcceptanceRecord } = require('../src/services/legalAcceptance');

function harness(existing = null, failCreate = false) {
  const calls = { writes: 0, mail: 0 };
  const user = { id: 'synthetic-user', correo: 'demo@example.test', estado: 'Activo', googleId: 'synthetic-google' };
  const created = [];
  const handlers = {};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/controllers/authController.js'), 'utf8'), {
    exports: handlers, console: { error() {} }, process: { env: { JWT_SECRET: 'synthetic' } },
    require(name) {
      if (name === '../services/legalAcceptance') return { hasLegalAcceptance, legalAcceptanceRecord };
      if (name === '../config/prisma') return { Usuario: {
        findUnique: async () => existing, findFirst: async () => existing,
        create: async query => { created.push(query); if (failCreate) throw Error("Fallo simulado de escritura anidada"); calls.writes++; return user; },
      } };
      if (name === 'bcryptjs') return { hash: async () => 'synthetic-hash' };
      if (name === 'jsonwebtoken') return { sign: () => 'synthetic-token' };
      if (name === 'crypto') return require('node:crypto');
      if (name === '../services/mailService') return { sendVerificationEmail: async () => { calls.mail++; } };
      if (name === 'google-auth-library') return { OAuth2Client: class {
        async verifyIdToken() { return { getPayload: () => ({ sub: user.googleId, email: user.correo, name: 'Demo' }) }; }
      } };
      throw Error(`Dependencia no simulada: ${name}`);
    },
  });
  const response = { statusCode: 200, status(code) { this.statusCode = code; return this; }, json(body) { this.body = body; return this; } };
  return { handlers, response, calls, user, created };
}

test('la aceptación exige un booleano verdadero y la versión exacta', () => {
  for (const acceptedPolicies of [false, undefined, null, 'true', 1, {}, []]) {
    assert.equal(hasLegalAcceptance({ acceptedPolicies, legalVersion: LEGAL_VERSION }), false);
  }
  for (const legalVersion of [undefined, 'anterior', {}, 2026]) assert.equal(hasLegalAcceptance({ acceptedPolicies: true, legalVersion }), false);
  assert.equal(hasLegalAcceptance({ acceptedPolicies: true, legalVersion: LEGAL_VERSION }), true);
});

test('sin aceptación no se crean cuentas ni se envían correos, por ninguna vía', async () => {
  for (const operation of ['register', 'googleLogin']) {
    for (const consent of [{}, { acceptedPolicies: 'true', legalVersion: LEGAL_VERSION }, { acceptedPolicies: true, legalVersion: 'antigua' }]) {
      const h = harness();
      await h.handlers[operation]({ body: { name: 'Demo', email: 'demo@example.test', password: 'demo1234', idToken: 'simulado', ...consent } }, h.response);
      assert.equal(h.response.body.code, 'LEGAL_ACCEPTANCE_REQUIRED');
      assert.equal(h.response.statusCode, operation === 'register' ? 400 : 428);
      assert.deepEqual(h.calls, { writes: 0, mail: 0 });
    }
  }
});

test('el registro tradicional y Google aceptan la versión vigente con servicios simulados', async () => {
  for (const operation of ['register', 'googleLogin']) {
    const h = harness();
    await h.handlers[operation]({ body: { name: 'Demo', email: 'demo@example.test', password: 'demo1234', idToken: 'simulado', acceptedPolicies: true, legalVersion: LEGAL_VERSION } }, h.response);
    assert.equal(h.response.statusCode, operation === 'register' ? 201 : 200);
    assert.equal(h.calls.writes, 1);
    assert.deepEqual(h.created[0].data.legalAcceptances.create, { privacyVersion: LEGAL_VERSION, termsVersion: LEGAL_VERSION });
    assert.equal(h.created[0].data.legalAcceptances.create.acceptedAt, undefined);
    assert.equal(h.calls.mail, operation === 'register' ? 1 : 0);
  }
});

test('Google conserva el acceso de las cuentas existentes sin nueva aceptación', async () => {
  const h = harness({ id: 'existing', googleId: 'synthetic-google', estado: 'Activo', emailVerificado: true });
  await h.handlers.googleLogin({ body: { idToken: 'simulado' } }, h.response);
  assert.equal(h.response.statusCode, 200);
  assert.equal(h.calls.writes, 0);
});

test('un fallo al guardar la aceptación no devuelve un registro exitoso ni envía correos', async () => {
  for (const operation of ['register', 'googleLogin']) {
    const h = harness(null, true);
    await h.handlers[operation]({ body: { name: 'Demo', email: 'demo@example.test', password: 'demo1234', idToken: 'simulado', acceptedPolicies: true, legalVersion: LEGAL_VERSION, acceptedAt: '1999-01-01', privacyVersion: 'inventada' } }, h.response);
    assert.equal(h.response.statusCode, operation === 'register' ? 500 : 401);
    assert.equal(h.response.body.token, undefined);
    assert.equal(h.calls.mail, 0);
    assert.equal(h.created[0].data.legalAcceptances.create.privacyVersion, LEGAL_VERSION);
    assert.equal(h.created[0].data.legalAcceptances.create.acceptedAt, undefined);
  }
});
