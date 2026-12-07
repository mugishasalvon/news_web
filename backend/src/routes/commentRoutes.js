const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const auth = require('../middleware/auth');
const { csrfProtection } = require('../middleware/csrf');

router.post('/', csrfProtection, commentController.create);
router.get('/news/:slug', csrfProtection, commentController.getByNews);

router.get('/admin', auth, commentController.getAllAdmin);
router.put('/:id/status', auth, csrfProtection, commentController.updateStatus);
router.delete('/:id', auth, csrfProtection, commentController.remove);

module.exports = router;
