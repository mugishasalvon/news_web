const tagModel = require('../models/tagModel');
const { logActivity } = require('../services/activityService');

const getAll = async (req, res) => {
  try {
    const data = await tagModel.getAll();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const tag = await tagModel.create(req.body);
    await logActivity(req.admin.id, 'create', 'tag', tag.id, req.body);
    res.status(201).json({ success: true, data: tag });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const tag = await tagModel.update(req.params.id, req.body);
    if (!tag) {
      return res.status(404).json({ success: false, message: 'Tag not found' });
    }
    await logActivity(req.admin.id, 'update', 'tag', req.params.id, req.body);
    res.json({ success: true, data: tag });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    await tagModel.remove(req.params.id);
    await logActivity(req.admin.id, 'delete', 'tag', req.params.id, {});
    res.json({ success: true, message: 'Tag deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, create, update, remove };
