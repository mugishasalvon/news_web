const express = require('express');
const router = express.Router();
const storyController = require('../controllers/storyController');
const adminOrAuthorAuth = require('../middleware/adminOrAuthorAuth');
const authorRole = require('../middleware/authorRole');
const { csrfProtection } = require('../middleware/csrf');

router.get('/public', csrfProtection, storyController.getAllPublic);
router.get('/', csrfProtection, storyController.getAll);
router.get('/admin', adminOrAuthorAuth, authorRole('stories_episodes', 'full'), csrfProtection, storyController.getAll);
router.get('/my', adminOrAuthorAuth, authorRole('stories_episodes', 'full'), csrfProtection, storyController.getMyStories);
router.get('/:id', csrfProtection, storyController.getById);
router.post('/', adminOrAuthorAuth, authorRole('stories_episodes', 'full'), csrfProtection, storyController.create);
router.put('/:id', adminOrAuthorAuth, authorRole('stories_episodes', 'full'), csrfProtection, storyController.update);
router.delete('/:id', adminOrAuthorAuth, authorRole('stories_episodes', 'full'), csrfProtection, storyController.remove);

module.exports = router;
