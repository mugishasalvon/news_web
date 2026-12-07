const authorModel = require('../models/authorModel');
const { logActivity } = require('../services/activityService');

const getAll = async (req, res) => {
  try {
    const data = await authorModel.getAll();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getAllAdmin = async (req, res) => {
  try {
    const data = await authorModel.getAllAdmin();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getById = async (req, res) => {
  try {
    const author = await authorModel.getPublicById(req.params.id);
    if (!author) {
      return res.status(404).json({ success: false, message: 'Author not found' });
    }
    res.json({ success: true, data: author });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getNewsByAuthor = async (req, res) => {
  try {
    const author = await authorModel.getPublicById(req.params.id);
    if (!author) {
      return res.status(404).json({ success: false, message: 'Author not found' });
    }
    const result = await authorModel.getNewsByAuthor(req.params.id, req.query);
    res.json({ success: true, author, ...result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const author = await authorModel.create(req.body);
    await logActivity(req.admin.id, 'create', 'author', author.id, req.body);
    res.status(201).json({ success: true, data: author });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const author = await authorModel.update(req.params.id, req.body);
    if (!author) {
      return res.status(404).json({ success: false, message: 'Author not found' });
    }
    await logActivity(req.admin.id, 'update', 'author', req.params.id, req.body);
    res.json({ success: true, data: author });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    await authorModel.remove(req.params.id);
    await logActivity(req.admin.id, 'delete', 'author', req.params.id, {});
    res.json({ success: true, message: 'Author deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, getAllAdmin, getById, getNewsByAuthor, create, update, remove };
