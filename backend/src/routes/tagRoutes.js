const express = require('express');
const router = express.Router();
const tagController = require('../controllers/tagController');
const auth = require('../middleware/auth');
const { csrfProtection } = require('../middleware/csrf');

router.get('/', csrfProtection, tagController.getAll);

router.post('/', auth, csrfProtection, tagController.create);
router.put('/:id', auth, csrfProtection, tagController.update);
router.delete('/:id', auth, csrfProtection, tagController.remove);

module.exports = router;
