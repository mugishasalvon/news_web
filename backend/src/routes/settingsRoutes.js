const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');
const adminOrAuthorAuth = require('../middleware/adminOrAuthorAuth');
const { csrfProtection } = require('../middleware/csrf');

router.get('/', adminOrAuthorAuth, settingsController.getAll);
router.put('/', adminOrAuthorAuth, csrfProtection, settingsController.update);

module.exports = router;
