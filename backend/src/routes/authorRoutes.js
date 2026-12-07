const express = require('express');
const router = express.Router();
const authorController = require('../controllers/authorController');
const auth = require('../middleware/auth');
const { csrfProtection } = require('../middleware/csrf');

router.get('/', csrfProtection, authorController.getAll);
router.get('/admin', auth, csrfProtection, authorController.getAllAdmin);
router.get('/:id/news', csrfProtection, authorController.getNewsByAuthor);
router.get('/:id', csrfProtection, authorController.getById);

router.post('/', auth, csrfProtection, authorController.create);
router.put('/:id', auth, csrfProtection, authorController.update);
router.delete('/:id', auth, csrfProtection, authorController.remove);

module.exports = router;
