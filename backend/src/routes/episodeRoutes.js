const express = require('express');
const router = express.Router();
const episodeController = require('../controllers/episodeController');
const auth = require('../middleware/auth');
const { csrfProtection } = require('../middleware/csrf');

router.get('/public', csrfProtection, episodeController.getAllPublic);
router.get('/', csrfProtection, episodeController.getAll);
router.get('/admin', auth, csrfProtection, episodeController.getAll);
router.get('/:id', csrfProtection, episodeController.getById);
router.post('/', auth, csrfProtection, episodeController.create);
router.put('/:id', auth, csrfProtection, episodeController.update);
router.delete('/:id', auth, csrfProtection, episodeController.remove);

module.exports = router;
