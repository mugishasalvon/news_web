const express = require('express');
const router = express.Router();
const newsController = require('../controllers/newsController');
const adminOrAuthorAuth = require('../middleware/adminOrAuthorAuth');
const authorRole = require('../middleware/authorRole');
const { csrfProtection } = require('../middleware/csrf');
const { upload } = require('../middleware/upload');

router.get('/admin', adminOrAuthorAuth, authorRole('news', 'full'), csrfProtection, newsController.getAllAdmin);
router.get('/admin/:id', adminOrAuthorAuth, authorRole('news', 'full'), csrfProtection, newsController.getById);
router.patch('/admin/:id/publish', adminOrAuthorAuth, authorRole('news', 'full'), csrfProtection, newsController.publish);
router.patch('/admin/:id/archive', adminOrAuthorAuth, authorRole('news', 'full'), csrfProtection, newsController.archive);
router.patch('/admin/:id/restore', adminOrAuthorAuth, authorRole('news', 'full'), csrfProtection, newsController.restore);
router.get('/', csrfProtection, newsController.getAll);
router.get('/featured', csrfProtection, newsController.getFeatured);
router.get('/:slug', csrfProtection, newsController.getBySlug);

router.post('/', adminOrAuthorAuth, authorRole('news', 'full'), csrfProtection, newsController.create);
router.post('/author', adminOrAuthorAuth, authorRole('news', 'full'), csrfProtection, newsController.createAuthor);
router.put('/:id', adminOrAuthorAuth, authorRole('news', 'full'), csrfProtection, newsController.update);
router.put('/author/:id', adminOrAuthorAuth, authorRole('news', 'full'), csrfProtection, newsController.updateAuthor);
router.delete('/:id', adminOrAuthorAuth, authorRole('news', 'full'), csrfProtection, newsController.remove);

module.exports = router;
