const express = require('express');
const router = express.Router();
const seasonController = require('../controllers/seasonController');
const auth = require('../middleware/auth');
const { csrfProtection } = require('../middleware/csrf');

router.get('/', csrfProtection, seasonController.getAll);
router.get('/admin', auth, csrfProtection, seasonController.getAll);
router.get('/:id', csrfProtection, seasonController.getById);
router.post('/', auth, csrfProtection, seasonController.create);
router.put('/:id', auth, csrfProtection, seasonController.update);
router.delete('/:id', auth, csrfProtection, seasonController.remove);

module.exports = router;
