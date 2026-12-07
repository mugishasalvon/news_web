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
    const story = await storyModel.create(req.body);
    await logActivity(req.admin.id, 'create', 'story', story.id, req.body);
    res.status(201).json({ success: true, data: story });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const story = await storyModel.update(req.params.id, req.body);
    if (!story) {
      return res.status(404).json({ success: false, message: 'Story not found' });
    }
    await logActivity(req.admin.id, 'update', 'story', req.params.id, req.body);
    res.json({ success: true, data: story });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    await storyModel.remove(req.params.id);
    await logActivity(req.admin.id, 'delete', 'story', req.params.id, {});
    res.json({ success: true, message: 'Story deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, getAllPublic, getById, create, update, remove };
