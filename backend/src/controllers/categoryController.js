const categoryModel = require('../models/categoryModel');
const { logActivity } = require('../services/activityService');

const getAll = async (req, res) => {
  try {
    const data = await categoryModel.getAll();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getAllAdmin = async (req, res) => {
  try {
    const data = await categoryModel.getAllAdmin();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getBySlug = async (req, res) => {
  try {
    const category = await categoryModel.getBySlug(req.params.slug);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    res.json({ success: true, data: category });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getNewsByCategory = async (req, res) => {
  try {
    const { page, limit } = req.query;
    const result = await categoryModel.getNewsByCategory(req.params.slug, { page, limit });
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const category = await categoryModel.create(req.body);
    await logActivity(req.admin.id, 'create', 'category', category.id, req.body);
    res.status(201).json({ success: true, data: category });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const category = await categoryModel.update(req.params.id, req.body);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    await logActivity(req.admin.id, 'update', 'category', req.params.id, req.body);
    res.json({ success: true, data: category });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    await categoryModel.remove(req.params.id);
    await logActivity(req.admin.id, 'delete', 'category', req.params.id, {});
    res.json({ success: true, message: 'Category deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const reorder = async (req, res) => {
  try {
    const data = await categoryModel.reorder(req.body.items);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, getAllAdmin, getBySlug, getNewsByCategory, create, update, remove, reorder };
