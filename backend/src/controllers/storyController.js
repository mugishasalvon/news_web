const storyModel = require('../models/storyModel');
const { logActivity } = require('../services/activityService');

const getAll = async (req, res) => {
  try {
    const data = await storyModel.getAll(req.query);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getMyStories = async (req, res) => {
  try {
    if (req.userType === 'admin') {
      return res.json({ success: true, data: [] });
    }
    const data = await storyModel.getAll({ ...req.query, author_id: req.author.id });
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getAllPublic = async (req, res) => {
  try {
    const data = await storyModel.getAll({ ...req.query, status: 'published' });
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getById = async (req, res) => {
  try {
    const story = await storyModel.getById(req.params.id);
    if (!story) {
      return res.status(404).json({ success: false, message: 'Story not found' });
    }
    res.json({ success: true, data: story });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const body = req.body || {};
    if (req.userType === 'author') {
      body.author_id = req.author.id;
    }
    const story = await storyModel.create(body);
    await logActivity(req.admin.id, 'create', 'story', story.id, body);
    res.status(201).json({ success: true, data: story });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const story = await storyModel.getById(req.params.id);
    if (!story) {
      return res.status(404).json({ success: false, message: 'Story not found' });
    }
    if (req.userType === 'author' && story.author_id !== req.author.id) {
      return res.status(403).json({ success: false, message: 'You can only edit your own stories' });
    }
    const updated = await storyModel.update(req.params.id, req.body);
    await logActivity(req.admin.id, 'update', 'story', req.params.id, req.body);
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const story = await storyModel.getById(req.params.id);
    if (!story) {
      return res.status(404).json({ success: false, message: 'Story not found' });
    }
    if (req.userType === 'author' && story.author_id !== req.author.id) {
      return res.status(403).json({ success: false, message: 'You can only delete your own stories' });
    }
    await storyModel.remove(req.params.id);
    await logActivity(req.admin.id, 'delete', 'story', req.params.id, {});
    res.json({ success: true, message: 'Story deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, getAllPublic, getById, getMyStories, create, update, remove };
