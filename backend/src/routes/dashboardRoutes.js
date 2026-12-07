const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const adminOrAuthorAuth = require('../middleware/adminOrAuthorAuth');

router.get('/', adminOrAuthorAuth, authController.dashboard);

module.exports = router;
