const jwt = require('jsonwebtoken');

function createVerifyToken({ db, verify = jwt.verify, secret = () => process.env.JWT_SECRET }) {
  return async (req, res, next) => {
    const authorization = req.headers.authorization;
    const token = typeof authorization === 'string' && /^Bearer \S+$/i.test(authorization) ? authorization.split(' ')[1] : null;
    let decoded;
    try {
      if (!token) throw new Error('Token ausente');
      decoded = verify(token, secret(), { algorithms: ['HS256'] });
      if (typeof decoded?.id !== 'string' || !decoded.id || !Number.isInteger(decoded.sv ?? 0) || (decoded.sv ?? 0) < 0) throw new Error('Token inválido');
    } catch {
      return res.status(401).json({ code: 'SESSION_REQUIRED', message: 'No autorizado' });
    }
    try {
      const user = await db.Usuario.findUnique({ where: { id: decoded.id }, select: { estado: true, sessionVersion: true } });
      // Los tokens anteriores a esta función pertenecen a la versión cero.
      if (!user || user.estado !== 'Activo' || user.sessionVersion !== (decoded.sv ?? 0)) {
        return res.status(401).json({ code: 'SESSION_REQUIRED', message: 'La sesión terminó. Inicia sesión de nuevo.' });
      }
      req.user = { ...decoded, sv: decoded.sv ?? 0 };
      return next();
    } catch {
      return res.status(503).json({ code: 'SECURITY_UNAVAILABLE', message: 'No se pudo comprobar la sesión' });
    }
  };
}

module.exports = { createVerifyToken };
