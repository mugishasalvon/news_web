const express = require('express');
const router = express.Router();
const authorController = require('../controllers/authorController');
const auth = require('../middleware/auth');
const authorAuth = require('../middleware/authorAuth');
const adminOrAuthorAuth = require('../middleware/adminOrAuthorAuth');
const { csrfProtection } = require('../middleware/csrf');

router.get('/', csrfProtection, authorController.getAll);
router.get('/admin', auth, csrfProtection, authorController.getAllAdmin);
router.get('/admin/activity', auth, csrfProtection, authorController.getAuthorActivity);
router.get('/me/activity', authorAuth, csrfProtection, authorController.getMyActivity);
router.get('/:id/news', csrfProtection, authorController.getNewsByAuthor);
router.get('/:id', csrfProtection, authorController.getById);

router.post('/', auth, csrfProtection, authorController.create);
router.put('/:id', auth, csrfProtection, authorController.update);
router.put('/:id/password', adminOrAuthorAuth, csrfProtection, authorController.setPassword);
router.put('/:id/role', auth, csrfProtection, authorController.setRole);
router.delete('/:id', auth, csrfProtection, authorController.remove);

module.exports = router;
