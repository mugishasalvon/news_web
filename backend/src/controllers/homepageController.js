const homepageModel = require('../models/homepageModel');
const { logActivity } = require('../services/activityService');

const getPublic = async (req, res) => {
  try {
    const sections = await homepageModel.getPublic();
    res.json({ success: true, data: sections });
  } catch (error) {
    console.error('Public homepage load failed:', error.message);
    res.status(500).json({ success: false, message: 'Failed to load homepage' });
  }
};

const getAdmin = async (req, res) => {
  try {
    const sections = await homepageModel.getAdmin();
    res.json({ success: true, data: sections });
  } catch (error) {
    console.error('Admin homepage load failed:', error.message);
    res.status(500).json({ success: false, message: 'Failed to load homepage settings' });
  }
};

const update = async (req, res) => {
  const sections = req.body?.sections;
  if (!Array.isArray(sections) || sections.length === 0 || sections.length > 20) {
    return res.status(400).json({ success: false, message: 'Provide between 1 and 20 homepage sections' });
  }

  const seenIds = new Set();
  for (const section of sections) {
    if (!section || typeof section !== 'object' || Array.isArray(section)) {
      return res.status(400).json({ success: false, message: 'Each homepage section must be an object' });
    }
    if (!Number.isInteger(Number(section.id)) || Number(section.id) <= 0 || seenIds.has(Number(section.id))) {
      return res.status(400).json({ success: false, message: 'Homepage section IDs must be unique positive integers' });
    }
    seenIds.add(Number(section.id));
    if (typeof section.title !== 'string' || !section.title.trim() || section.title.length > 100) {
      return res.status(400).json({ success: false, message: 'Section titles are required and limited to 100 characters' });
    }
    if (!Number.isInteger(Number(section.sort_order)) || Number(section.sort_order) < 0) {
      return res.status(400).json({ success: false, message: 'Section order must be a non-negative integer' });
    }
    if (!Number.isInteger(Number(section.article_limit)) || Number(section.article_limit) < 1 || Number(section.article_limit) > 20) {
      return res.status(400).json({ success: false, message: 'Article limits must be between 1 and 20' });
    }
    if (typeof section.is_enabled !== 'boolean' || !Array.isArray(section.article_ids)) {
      return res.status(400).json({ success: false, message: 'Section enabled state and selected articles are required' });
    }
    if (section.article_ids.length > 100 || section.article_ids.some((id) => !Number.isInteger(Number(id)) || Number(id) <= 0)) {
      return res.status(400).json({ success: false, message: 'Selected article IDs are invalid' });
    }
  }

  try {
    const data = await homepageModel.updateSections(sections.map((section) => ({
      ...section,
      id: Number(section.id),
      sort_order: Number(section.sort_order),
      article_limit: Number(section.article_limit),
      article_ids: [...new Set(section.article_ids.map(Number))],
    })));
    await logActivity(req.admin.id, 'update', 'homepage', null, { sections: sections.length });
    res.json({ success: true, data });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ success: false, message: error.message });
    }
    console.error('Homepage update failed:', error.message);
    res.status(500).json({ success: false, message: 'Failed to save homepage settings' });
  }
};

module.exports = { getPublic, getAdmin, update };
