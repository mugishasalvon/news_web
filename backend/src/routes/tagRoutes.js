const express = require('express');
const router = express.Router();
const tagController = require('../controllers/tagController');
const adminOrAuthorAuth = require('../middleware/adminOrAuthorAuth');
const { csrfProtection } = require('../middleware/csrf');

router.get('/', csrfProtection, tagController.getAll);

router.post('/', adminOrAuthorAuth, csrfProtection, tagController.create);
router.put('/:id', adminOrAuthorAuth, csrfProtection, tagController.update);
router.delete('/:id', adminOrAuthorAuth, csrfProtection, tagController.remove);

module.exports = router;
