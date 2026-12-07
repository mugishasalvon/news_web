const adModel = require('../models/adModel');
const { logActivity } = require('../services/activityService');

const allowedPositions = new Set([
  'homepage_top', 'homepage_sidebar', 'between_cards', 'article_sidebar',
  'article_content', 'footer', 'sidebar', 'header', 'inline',
]);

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
  const normalized = value.replace('T', ' ');
  return { valid: true, value: normalized.length === 16 ? `${normalized}:00` : normalized };
};

const validateInput = (body, partial = false) => {
  const data = {};
  if (!partial || body.title !== undefined) {
    if (typeof body.title !== 'string' || !body.title.trim() || body.title.length > 255) {
      return { error: 'Ad title is required and limited to 255 characters' };
    }
    data.title = body.title.trim();
  }
  for (const field of ['image_url', 'link_url']) {
    if (body[field] === undefined) continue;
    const value = body[field];
    if (value !== null && value !== '' && (typeof value !== 'string' || value.length > 255)) {
      return { error: `${field === 'image_url' ? 'Image' : 'Link'} URL must be limited to 255 characters` };
    }
    if (field === 'link_url' && value) {
      try {
        const url = new URL(value);
        if (!['http:', 'https:'].includes(url.protocol)) return { error: 'Link URL must use HTTP or HTTPS' };
      } catch {
        return { error: 'Provide a valid link URL' };
      }
    }
    data[field] = value || null;
  }
  if (body.position !== undefined || !partial) {
    const position = body.position || 'sidebar';
    if (!allowedPositions.has(position)) return { error: 'Select a valid ad position' };
    data.position = position;
  }
  if (body.is_active !== undefined) {
    if (![true, false, 0, 1].includes(body.is_active)) return { error: 'Invalid active state' };
    data.is_active = Boolean(body.is_active);
  } else if (!partial) {
    data.is_active = true;
  }
  for (const field of ['starts_at', 'ends_at']) {
    const date = normalizeDate(body[field]);
    if (!date.valid) return { error: `Invalid ${field === 'starts_at' ? 'start' : 'end'} date` };
    if (date.value !== undefined) data[field] = date.value;
  }
  if (data.starts_at && data.ends_at && new Date(data.starts_at) >= new Date(data.ends_at)) {
    return { error: 'Ad end date must be after its start date' };
  }
  return { data };
};

const getAll = async (req, res) => {
  try {
    const { position } = req.query;
    const data = await adModel.getAll({ position, isActive: true });
    for (const ad of data) {
      await adModel.trackImpression(ad.id);
    }
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getAllAdmin = async (req, res) => {
  try {
    const data = await adModel.getAllAdmin();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getById = async (req, res) => {
  try {
    const ad = await adModel.getById(req.params.id);
    if (!ad) {
      return res.status(404).json({ success: false, message: 'Advertisement not found' });
    }
    res.json({ success: true, data: ad });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const create = async (req, res) => {
  const validation = validateInput(req.body || {});
  if (validation.error) return res.status(400).json({ success: false, message: validation.error });
  try {
    const ad = await adModel.create(validation.data);
    await logActivity(req.admin.id, 'create', 'ad', ad.id, validation.data);
    res.status(201).json({ success: true, data: ad });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ success: false, message: err.message });
    res.status(500).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const existing = await adModel.getById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Advertisement not found' });
    const body = req.body || {};
    const validation = validateInput(body, true);
    if (validation.error) return res.status(400).json({ success: false, message: validation.error });
    const startsAt = body.starts_at === undefined ? existing.starts_at : validation.data.starts_at;
    const endsAt = body.ends_at === undefined ? existing.ends_at : validation.data.ends_at;
    const normalizedStart = normalizeDate(startsAt);
    const normalizedEnd = normalizeDate(endsAt);
    if (!normalizedStart.valid || !normalizedEnd.valid) {
      return res.status(400).json({ success: false, message: 'Invalid advertisement schedule' });
    }
    if (normalizedStart.value && normalizedEnd.value && new Date(normalizedStart.value) >= new Date(normalizedEnd.value)) {
      return res.status(400).json({ success: false, message: 'Ad end date must be after its start date' });
    }
    const ad = await adModel.update(req.params.id, validation.data);
    if (!ad) {
      return res.status(404).json({ success: false, message: 'Advertisement not found' });
    }
    await logActivity(req.admin.id, 'update', 'ad', req.params.id, validation.data);
    res.json({ success: true, data: ad });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const removed = await adModel.remove(req.params.id);
    if (!removed) return res.status(404).json({ success: false, message: 'Advertisement not found' });
    await logActivity(req.admin.id, 'delete', 'ad', req.params.id, {});
    res.json({ success: true, message: 'Advertisement deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const trackClick = async (req, res) => {
  try {
    await adModel.trackClick(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, getAllAdmin, getById, create, update, remove, trackClick };
