const express = require('express');
const router = express.Router();
const newsController = require('../controllers/newsController');
const auth = require('../middleware/auth');
const { csrfProtection } = require('../middleware/csrf');
const { upload } = require('../middleware/upload');

router.get('/admin', auth, csrfProtection, newsController.getAllAdmin);
router.get('/admin/:id', auth, csrfProtection, newsController.getById);
router.patch('/admin/:id/publish', auth, csrfProtection, newsController.publish);
router.patch('/admin/:id/archive', auth, csrfProtection, newsController.archive);
router.patch('/admin/:id/restore', auth, csrfProtection, newsController.restore);
router.get('/', csrfProtection, newsController.getAll);
router.get('/featured', csrfProtection, newsController.getFeatured);
router.get('/:slug', csrfProtection, newsController.getBySlug);

router.post('/', auth, csrfProtection, newsController.create);
router.put('/:id', auth, csrfProtection, newsController.update);
router.delete('/:id', auth, csrfProtection, newsController.remove);

module.exports = router;
