const seasonModel = require('../models/seasonModel');
const { logActivity } = require('../services/activityService');

const getAll = async (req, res) => {
  try {
    const data = await seasonModel.getAll(req.query);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getById = async (req, res) => {
  try {
    const season = await seasonModel.getById(req.params.id);
    if (!season) {
      return res.status(404).json({ success: false, message: 'Season not found' });
    }
    res.json({ success: true, data: season });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const season = await seasonModel.create(req.body);
    await logActivity(req.admin.id, 'create', 'season', season.id, req.body);
    res.status(201).json({ success: true, data: season });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const season = await seasonModel.update(req.params.id, req.body);
    if (!season) {
      return res.status(404).json({ success: false, message: 'Season not found' });
    }
    await logActivity(req.admin.id, 'update', 'season', req.params.id, req.body);
    res.json({ success: true, data: season });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    await seasonModel.remove(req.params.id);
    await logActivity(req.admin.id, 'delete', 'season', req.params.id, {});
    res.json({ success: true, message: 'Season deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, getById, create, update, remove };
