const express = require('express');
const router = express.Router();
const homepageController = require('../controllers/homepageController');
const adminOrAuthorAuth = require('../middleware/adminOrAuthorAuth');
const { csrfProtection } = require('../middleware/csrf');

const publicRouter = express.Router();
publicRouter.get('/', csrfProtection, homepageController.getPublic);

router.get('/', adminOrAuthorAuth, homepageController.getAdmin);
router.put('/', adminOrAuthorAuth, csrfProtection, homepageController.update);

module.exports = { publicRouter, adminRouter: router };
