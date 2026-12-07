const settingsModel = require('../models/settingsModel');
const { logActivity } = require('../services/activityService');

const getAll = async (req, res) => {
  try {
    const data = await settingsModel.getAll();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const updates = req.body;
    for (const [key, value] of Object.entries(updates)) {
      await settingsModel.update(key, String(value));
    }
    await logActivity(req.admin.id, 'update', 'settings', null, updates);
    const data = await settingsModel.getAll();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, update };
