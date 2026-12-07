const express = require('express');
const router = express.Router();
const homepageController = require('../controllers/homepageController');
const auth = require('../middleware/auth');
const { csrfProtection } = require('../middleware/csrf');

const publicRouter = express.Router();
publicRouter.get('/', csrfProtection, homepageController.getPublic);

router.get('/', auth, homepageController.getAdmin);
router.put('/', auth, csrfProtection, homepageController.update);

module.exports = { publicRouter, adminRouter: router };
