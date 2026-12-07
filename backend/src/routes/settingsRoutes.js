const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');
const auth = require('../middleware/auth');
const { csrfProtection } = require('../middleware/csrf');

router.get('/', auth, settingsController.getAll);
router.put('/', auth, csrfProtection, settingsController.update);

module.exports = router;
