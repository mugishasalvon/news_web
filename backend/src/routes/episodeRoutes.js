const express = require('express');
const router = express.Router();
const episodeController = require('../controllers/episodeController');
const adminOrAuthorAuth = require('../middleware/adminOrAuthorAuth');
const authorRole = require('../middleware/authorRole');
const { csrfProtection } = require('../middleware/csrf');

router.get('/public', csrfProtection, episodeController.getAllPublic);
router.get('/', csrfProtection, episodeController.getAll);
router.get('/admin', adminOrAuthorAuth, authorRole('stories_episodes', 'full'), csrfProtection, episodeController.getAll);
router.get('/my', adminOrAuthorAuth, authorRole('stories_episodes', 'full'), csrfProtection, episodeController.getMyEpisodes);
router.get('/:id', csrfProtection, episodeController.getById);
router.post('/', adminOrAuthorAuth, authorRole('stories_episodes', 'full'), csrfProtection, episodeController.create);
router.put('/:id', adminOrAuthorAuth, authorRole('stories_episodes', 'full'), csrfProtection, episodeController.update);
router.delete('/:id', adminOrAuthorAuth, authorRole('stories_episodes', 'full'), csrfProtection, episodeController.remove);

module.exports = router;
