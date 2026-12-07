const express = require('express');
const router = express.Router();
const adController = require('../controllers/adController');
const auth = require('../middleware/auth');
const { csrfProtection } = require('../middleware/csrf');

router.get('/', csrfProtection, adController.getAll);
router.get('/admin', auth, adController.getAllAdmin);
router.get('/admin/:id', auth, adController.getById);
router.post('/:id/click', adController.trackClick);

router.post('/', auth, csrfProtection, adController.create);
router.put('/admin/:id', auth, csrfProtection, adController.update);
router.delete('/admin/:id', auth, csrfProtection, adController.remove);

module.exports = router;
