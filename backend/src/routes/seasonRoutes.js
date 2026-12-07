const express = require('express');
const router = express.Router();
const seasonController = require('../controllers/seasonController');
const adminOrAuthorAuth = require('../middleware/adminOrAuthorAuth');
const { csrfProtection } = require('../middleware/csrf');

router.get('/', csrfProtection, seasonController.getAll);
router.get('/admin', adminOrAuthorAuth, csrfProtection, seasonController.getAll);
router.get('/:id', csrfProtection, seasonController.getById);
router.post('/', adminOrAuthorAuth, csrfProtection, seasonController.create);
router.put('/:id', adminOrAuthorAuth, csrfProtection, seasonController.update);
router.delete('/:id', adminOrAuthorAuth, csrfProtection, seasonController.remove);

module.exports = router;
