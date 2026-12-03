const express = require('express');
const router = express.Router();

const { getMyProfile } = require('../controllers/userController');
const { verifyToken } = require('../middlewares/auth');
const { updateMyProfile } = require('../controllers/userController');

const security = require('../controllers/securityController').createSecurityController({
  db: require('../config/prisma'), bcrypt: require('bcryptjs'),
});

router.get('/me/security', verifyToken, security.get);
router.put('/me/password', verifyToken, security.changePassword);
router.post('/me/logout-all', verifyToken, security.logoutAll);

router.get('/me', verifyToken, getMyProfile);
router.put('/me', verifyToken, updateMyProfile);
router.delete('/me', verifyToken, require('../controllers/userController').deleteAccount);

module.exports = router;
