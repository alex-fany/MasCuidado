const { createVerifyToken } = require('./sessionAuth');

// La carga diferida permite probar la validación sin abrir conexiones reales.
exports.verifyToken = (req, res, next) => createVerifyToken({ db: require('../config/prisma') })(req, res, next);
