const express = require('express');
const router = express.Router();
const breakingController = require('../controllers/breakingController');
const auth = require('../middleware/auth');
const { csrfProtection } = require('../middleware/csrf');

router.get('/', auth, breakingController.getAll);
router.get('/active', breakingController.getActive);

router.post('/', auth, csrfProtection, breakingController.create);
router.put('/:id', auth, csrfProtection, breakingController.update);
router.delete('/:id', auth, csrfProtection, breakingController.remove);

module.exports = router;
