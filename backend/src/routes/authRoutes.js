const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');
const { loginLimiter } = require('../middleware/rateLimiter');
const { csrfProtection, generateCsrfToken } = require('../middleware/csrf');

router.post('/login', loginLimiter, authController.login);
router.post('/logout', authController.logout);
router.get('/me', auth, authController.me);
router.patch('/me', auth, csrfProtection, authController.updateProfile);
router.post('/password', auth, csrfProtection, authController.changePassword);
router.get('/dashboard', auth, authController.dashboard);

router.get('/csrf-token', (req, res) => {
  const token = generateCsrfToken();
  res.cookie('csrf_token', token, {
    path: '/',
    sameSite: 'Strict',
    secure: process.env.NODE_ENV === 'production',
    httpOnly: false,
  });
  res.json({ csrfToken: token });
});

module.exports = router;
