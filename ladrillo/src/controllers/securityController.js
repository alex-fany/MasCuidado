const { sessionUserId } = require('../services/petAccess');
const { validatePasswordChange } = require('../services/passwordPolicy');
const { createSecurityRateLimit } = require('../services/securityRateLimit');

function createSecurityController({ db, bcrypt, consumeAttempt = createSecurityRateLimit() }) {
  const reply = (res, status, code, field) => res.status(status).json({ code, ...(field ? { field } : {}) });
  const guard = operation => async (req, res) => {
    res.set('Cache-Control', 'no-store');
    try { return await operation(req, res, sessionUserId(req)); } catch (error) {
      return reply(res, error.status === 401 ? 401 : 500, error.status === 401 ? 'SESSION_REQUIRED' : 'SECURITY_ERROR');
    }
  };
  const account = async userId => db.Usuario.findUnique({ where: { id: userId },
    select: { id: true, password: true, googleId: true, emailVerificado: true, estado: true } });
  return {
    get: guard(async (_req, res, userId) => {
      const user = await account(userId);
      if (!user || user.estado !== 'Activo') return reply(res, 401, 'SESSION_REQUIRED');
      // Solo se devuelven capacidades de acceso, nunca hashes ni identificadores de Google.
      return res.json({ hasPassword: Boolean(user.password), googleLinked: Boolean(user.googleId), emailVerified: Boolean(user.emailVerificado) });
    }),
    changePassword: guard(async (req, res, userId) => {
      const validation = validatePasswordChange(req.body);
      if (validation) return reply(res, 400, validation.code, validation.field);
      const retryAfter = consumeAttempt(userId);
      if (retryAfter) {
        res.set('Retry-After', String(retryAfter));
        return reply(res, 429, 'TOO_MANY_ATTEMPTS');
      }
      const user = await account(userId);
      if (!user || user.estado !== 'Activo') return reply(res, 401, 'SESSION_REQUIRED');
      if (!user.password) return reply(res, 409, 'GOOGLE_MANAGED');
      const { currentPassword, newPassword } = req.body;
      if (!await bcrypt.compare(currentPassword, user.password)) return reply(res, 400, 'CURRENT_PASSWORD_INVALID', 'currentPassword');
      if (await bcrypt.compare(newPassword, user.password)) return reply(res, 400, 'PASSWORD_UNCHANGED', 'newPassword');
      const password = await bcrypt.hash(newPassword, 10);
      // La condición evita sobrescribir un cambio o una recuperación concurrentes.
      const updated = await db.Usuario.updateMany({ where: { id: userId, password: user.password, estado: 'Activo', sessionVersion: req.user.sv ?? 0 },
        data: { password, reset_token: null, reset_token_exp: null, sessionVersion: { increment: 1 } } });
      if (updated.count !== 1) return reply(res, 409, 'ACCOUNT_CHANGED');
      return res.json({ success: true, code: 'PASSWORD_CHANGED' });
    }),
    logoutAll: guard(async (req, res, userId) => {
      if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body) || Object.keys(req.body).length) return reply(res, 400, 'INVALID_FIELDS');
      const retryAfter = consumeAttempt(userId);
      if (retryAfter) { res.set('Retry-After', String(retryAfter)); return reply(res, 429, 'TOO_MANY_ATTEMPTS'); }
      const updated = await db.Usuario.updateMany({ where: { id: userId, estado: 'Activo', sessionVersion: req.user.sv ?? 0 },
        data: { sessionVersion: { increment: 1 } } });
      if (updated.count !== 1) return reply(res, 401, 'SESSION_REQUIRED');
      return res.json({ success: true, code: 'SESSIONS_REVOKED' });
    }),
  };
}

module.exports = { createSecurityController };
