const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const adminOrAuthorAuth = require('../middleware/adminOrAuthorAuth');
const { csrfProtection } = require('../middleware/csrf');

router.post('/', csrfProtection, commentController.create);
router.get('/news/:slug', csrfProtection, commentController.getByNews);

router.get('/admin', adminOrAuthorAuth, commentController.getAllAdmin);
router.put('/:id/status', adminOrAuthorAuth, csrfProtection, commentController.updateStatus);
router.delete('/:id', adminOrAuthorAuth, csrfProtection, commentController.remove);

module.exports = router;
