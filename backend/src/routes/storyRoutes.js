const express = require('express');
const router = express.Router();
const storyController = require('../controllers/storyController');
const auth = require('../middleware/auth');
const { csrfProtection } = require('../middleware/csrf');

router.get('/public', csrfProtection, storyController.getAllPublic);
router.get('/', csrfProtection, storyController.getAll);
router.get('/admin', auth, csrfProtection, storyController.getAll);
router.get('/:id', csrfProtection, storyController.getById);
router.post('/', auth, csrfProtection, storyController.create);
router.put('/:id', auth, csrfProtection, storyController.update);
router.delete('/:id', auth, csrfProtection, storyController.remove);

module.exports = router;
