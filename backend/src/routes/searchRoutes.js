const express = require('express');
const router = express.Router();
const newsController = require('../controllers/newsController');
const { csrfProtection } = require('../middleware/csrf');

router.get('/', csrfProtection, newsController.search);

module.exports = router;
