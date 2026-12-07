const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authorController = require('../controllers/authorController');
const auth = require('../middleware/auth');
const authorAuth = require('../middleware/authorAuth');
const adminOrAuthorAuth = require('../middleware/adminOrAuthorAuth');
const { loginLimiter } = require('../middleware/rateLimiter');
const { csrfProtection, generateCsrfToken } = require('../middleware/csrf');

router.post('/login', loginLimiter, authController.login);
router.post('/logout', authController.logout);
router.get('/me', auth, authController.me);
router.patch('/me', auth, csrfProtection, authController.updateProfile);
router.post('/password', auth, csrfProtection, authController.changePassword);
router.get('/dashboard', adminOrAuthorAuth, authController.dashboard);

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

const authorRouter = express.Router();
authorRouter.post('/login', loginLimiter, authController.authorLogin);
authorRouter.post('/logout', authController.authorLogout);
authorRouter.get('/me', authorAuth, authController.authorMe);
authorRouter.patch('/me', authorAuth, csrfProtection, authorController.updateSelf);

module.exports = router;
module.exports.authorRouter = authorRouter;
