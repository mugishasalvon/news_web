const breakingModel = require('../models/breakingModel');
const { logActivity } = require('../services/activityService');

const normalizeDate = (value) => {
  if (value === undefined) return { valid: true, value };
  if (value === null || value === '') return { valid: true, value: null };
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return { valid: false };
    return { valid: true, value: value.toISOString().slice(0, 19).replace('T', ' ') };
  }
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2})?$/.test(value)) {
    return { valid: false };
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return { valid: false };
  return { valid: true, value: value.replace('T', ' ').length === 16 ? `${value.replace('T', ' ')}:00` : value.replace('T', ' ') };
};

const validateInput = (body, partial = false) => {
  const data = {};
  if (!partial || body.news_id !== undefined) {
    const newsId = Number(body.news_id);
    if (!Number.isSafeInteger(newsId) || newsId <= 0) return { error: 'Select a valid published article' };
    data.news_id = newsId;
  }
  if (!partial || body.title !== undefined) {
    if (typeof body.title !== 'string' || !body.title.trim() || body.title.length > 255) {
      return { error: 'Ticker title is required and limited to 255 characters' };
    }
    data.title = body.title.trim();
  }
  if (body.is_active !== undefined) {
    if (![true, false, 0, 1].includes(body.is_active)) return { error: 'Invalid active state' };
    data.is_active = Boolean(body.is_active);
  } else if (!partial) {
    data.is_active = true;
  }
  for (const field of ['sort_order', 'priority']) {
    const value = body[field] === undefined && !partial ? (field === 'priority' ? 0 : 0) : body[field];
    if (value === undefined) continue;
    const number = Number(value);
    const maximum = field === 'priority' ? 255 : 100000;
    if (!Number.isInteger(number) || number < 0 || number > maximum) {
      return { error: `${field === 'priority' ? 'Priority' : 'Sort order'} is outside the allowed range` };
    }
    data[field] = number;
  }
  for (const field of ['starts_at', 'expires_at']) {
    const date = normalizeDate(body[field]);
    if (!date.valid) return { error: `Invalid ${field === 'starts_at' ? 'start' : 'expiry'} date` };
    if (date.value !== undefined) data[field] = date.value;
  }
  if (data.starts_at && data.expires_at && new Date(data.starts_at) >= new Date(data.expires_at)) {
    return { error: 'Expiry date must be after the start date' };
  }
  return { data };
};

const getAll = async (req, res) => {
  try {
    const data = await breakingModel.getAll();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getActive = async (req, res) => {
  try {
    const data = await breakingModel.getActive();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const create = async (req, res) => {
  const validation = validateInput(req.body || {});
  if (validation.error) return res.status(400).json({ success: false, message: validation.error });
  try {
    const breaking = await breakingModel.create(validation.data);
    await logActivity(req.admin.id, 'create', 'breaking', breaking.id, validation.data);
    res.status(201).json({ success: true, data: breaking });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ success: false, message: err.message });
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, message: 'This article is already in breaking news' });
    res.status(500).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  const validation = validateInput(req.body || {}, true);
  if (validation.error) return res.status(400).json({ success: false, message: validation.error });
  try {
    const breaking = await breakingModel.update(req.params.id, validation.data);
    if (!breaking) {
      return res.status(404).json({ success: false, message: 'Breaking news not found' });
    }
    await logActivity(req.admin.id, 'update', 'breaking', req.params.id, validation.data);
    res.json({ success: true, data: breaking });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ success: false, message: err.message });
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, message: 'This article is already in breaking news' });
    res.status(500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const removed = await breakingModel.remove(req.params.id);
    if (!removed) return res.status(404).json({ success: false, message: 'Breaking news not found' });
    await logActivity(req.admin.id, 'delete', 'breaking', req.params.id, {});
    res.json({ success: true, message: 'Breaking news removed' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, getActive, create, update, remove };
