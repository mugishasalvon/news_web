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
    const episode = await episodeModel.create(req.body);
    await logActivity(req.admin.id, 'create', 'episode', episode.id, req.body);
    res.status(201).json({ success: true, data: episode });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const episode = await episodeModel.update(req.params.id, req.body);
    if (!episode) {
      return res.status(404).json({ success: false, message: 'Episode not found' });
    }
    await logActivity(req.admin.id, 'update', 'episode', req.params.id, req.body);
    res.json({ success: true, data: episode });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    await episodeModel.remove(req.params.id);
    await logActivity(req.admin.id, 'delete', 'episode', req.params.id, {});
    res.json({ success: true, message: 'Episode deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, getAllPublic, getById, create, update, remove };
