const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const adminOrAuthorAuth = require('../middleware/adminOrAuthorAuth');

router.get('/', adminOrAuthorAuth, analyticsController.getOverview);

module.exports = router;
