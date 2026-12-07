const episodeModel = require('../models/episodeModel');
const { logActivity } = require('../services/activityService');

const getAll = async (req, res) => {
  try {
    const data = await episodeModel.getAll(req.query);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getMyEpisodes = async (req, res) => {
  try {
    if (req.userType === 'admin') {
      return res.json({ success: true, data: [] });
    }
    const data = await episodeModel.getAll({ ...req.query, author_id: req.author.id });
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getAllPublic = async (req, res) => {
  try {
    const data = await episodeModel.getAll({ ...req.query, status: 'published' });
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getById = async (req, res) => {
  try {
    const episode = await episodeModel.getById(req.params.id);
    if (!episode) {
      return res.status(404).json({ success: false, message: 'Episode not found' });
    }
    res.json({ success: true, data: episode });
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
    const episode = await episodeModel.create(body);
    await logActivity(req.admin.id, 'create', 'episode', episode.id, body);
    res.status(201).json({ success: true, data: episode });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const episode = await episodeModel.getById(req.params.id);
    if (!episode) {
      return res.status(404).json({ success: false, message: 'Episode not found' });
    }
    if (req.userType === 'author' && episode.author_id !== req.author.id) {
      return res.status(403).json({ success: false, message: 'You can only edit your own episodes' });
    }
    const updated = await episodeModel.update(req.params.id, req.body);
    await logActivity(req.admin.id, 'update', 'episode', req.params.id, req.body);
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const episode = await episodeModel.getById(req.params.id);
    if (!episode) {
      return res.status(404).json({ success: false, message: 'Episode not found' });
    }
    if (req.userType === 'author' && episode.author_id !== req.author.id) {
      return res.status(403).json({ success: false, message: 'You can only delete your own episodes' });
    }
    await episodeModel.remove(req.params.id);
    await logActivity(req.admin.id, 'delete', 'episode', req.params.id, {});
    res.json({ success: true, message: 'Episode deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, getAllPublic, getById, getMyEpisodes, create, update, remove };
