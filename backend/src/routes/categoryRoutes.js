const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const auth = require('../middleware/auth');
const { csrfProtection } = require('../middleware/csrf');

router.get('/', csrfProtection, categoryController.getAll);
router.get('/admin', auth, csrfProtection, categoryController.getAllAdmin);
router.get('/:slug', csrfProtection, categoryController.getBySlug);
router.get('/:slug/news', csrfProtection, categoryController.getNewsByCategory);
router.post('/', auth, csrfProtection, categoryController.create);
router.put('/reorder', auth, csrfProtection, categoryController.reorder);
router.put('/:id', auth, csrfProtection, categoryController.update);
router.delete('/:id', auth, csrfProtection, categoryController.remove);

module.exports = router;
