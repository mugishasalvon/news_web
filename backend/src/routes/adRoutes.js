const express = require('express');
const router = express.Router();
const adController = require('../controllers/adController');
const adminOrAuthorAuth = require('../middleware/adminOrAuthorAuth');
const { csrfProtection } = require('../middleware/csrf');

router.get('/', csrfProtection, adController.getAll);
router.get('/admin', adminOrAuthorAuth, adController.getAllAdmin);
router.get('/admin/:id', adminOrAuthorAuth, adController.getById);
router.post('/:id/click', adController.trackClick);

router.post('/', adminOrAuthorAuth, csrfProtection, adController.create);
router.put('/admin/:id', adminOrAuthorAuth, csrfProtection, adController.update);
router.delete('/admin/:id', adminOrAuthorAuth, csrfProtection, adController.remove);

module.exports = router;
