const express = require('express');
const router = express.Router();
const breakingController = require('../controllers/breakingController');
const adminOrAuthorAuth = require('../middleware/adminOrAuthorAuth');
const { csrfProtection } = require('../middleware/csrf');

router.get('/', adminOrAuthorAuth, breakingController.getAll);
router.get('/active', breakingController.getActive);

router.post('/', adminOrAuthorAuth, csrfProtection, breakingController.create);
router.put('/:id', adminOrAuthorAuth, csrfProtection, breakingController.update);
router.delete('/:id', adminOrAuthorAuth, csrfProtection, breakingController.remove);

module.exports = router;
