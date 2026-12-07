const newsModel = require('../models/newsModel');
const { logActivity } = require('../services/activityService');
const { sanitize } = require('../services/sanitizeService');

const articleStatuses = ['draft', 'published', 'scheduled', 'archived', 'deleted'];
const articleSorts = ['updated', 'newest', 'oldest', 'title_asc', 'title_desc', 'popular', 'published'];

const isValidDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

const parseOptionalId = (value) => {
  if (value === undefined || value === '') return null;
  if (!/^\d+$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

const parseTagIds = (value) => {
  if (!Array.isArray(value) || value.length > 20) return null;
  const ids = value.map(Number);
  if (ids.some((id) => !Number.isSafeInteger(id) || id <= 0)) return null;
  return [...new Set(ids)];
};

const isValidThumbnailPosition = (value) =>
  Number.isInteger(value) && value >= 0 && value <= 100;

const getAll = async (req, res) => {
  try {
    const { page, limit } = req.query;
    const result = await newsModel.getAll({ page, limit });
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getAllAdmin = async (req, res) => {
  try {
    const { page, limit, status, q, category_id, author_id, from_date, to_date, sort = 'updated' } = req.query;
    if (status && status !== 'all' && !articleStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid article status' });
    }
    const categoryId = parseOptionalId(category_id);
    const authorId = parseOptionalId(author_id);
    if ((category_id && !categoryId) || (author_id && !authorId)) {
      return res.status(400).json({ success: false, message: 'Invalid category or author filter' });
    }
    if ((from_date && !isValidDate(from_date)) || (to_date && !isValidDate(to_date))) {
      return res.status(400).json({ success: false, message: 'Invalid date filter' });
    }
    if (from_date && to_date && from_date > to_date) {
      return res.status(400).json({ success: false, message: 'Start date must not be after end date' });
    }
    if (!articleSorts.includes(sort)) {
      return res.status(400).json({ success: false, message: 'Invalid sort order' });
    }
    const result = await newsModel.getAllAdmin({
      page,
      limit,
      status,
      q: typeof q === 'string' ? q.trim().slice(0, 200) : '',
      category_id: categoryId,
      author_id: authorId,
      from_date,
      to_date,
      sort,
    });
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getBySlug = async (req, res) => {
  try {
    const article = await newsModel.getBySlug(req.params.slug);
    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }
    await newsModel.incrementReadCount(article.id);
    res.json({ success: true, data: article });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getById = async (req, res) => {
  try {
    const article = await newsModel.getById(req.params.id);
    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }
    res.json({ success: true, data: article });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const body = req.body || {};
    for (const key of ['thumbnail_position_x', 'thumbnail_position_y']) {
      if (body[key] !== undefined && !isValidThumbnailPosition(body[key])) {
        return res.status(400).json({ success: false, message: 'Thumbnail position must be an integer from 0 to 100' });
      }
    }
    if (body.tag_ids !== undefined) {
      const tagIds = parseTagIds(body.tag_ids);
      if (!tagIds) {
        return res.status(400).json({ success: false, message: 'Select up to 20 valid tags' });
      }
      body.tag_ids = tagIds;
    } else {
      body.tag_ids = [];
    }
    const data = {
      ...body,
      ...(req.userType === 'author' ? { author_id: req.author.id } : {}),
      thumbnail_position_x: body.thumbnail_position_x ?? 50,
      thumbnail_position_y: body.thumbnail_position_y ?? 50,
      content: sanitize(body.content),
    };
    const article = await newsModel.create(data);
    await logActivity(req.admin.id, 'create', 'news', article.id, data);
    res.status(201).json({ success: true, data: article });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ success: false, message: err.message });
    res.status(500).json({ success: false, message: err.message });
  }
};

const createAuthor = async (req, res) => {
  try {
    const body = req.body || {};
    for (const key of ['thumbnail_position_x', 'thumbnail_position_y']) {
      if (body[key] !== undefined && !isValidThumbnailPosition(body[key])) {
        return res.status(400).json({ success: false, message: 'Thumbnail position must be an integer from 0 to 100' });
      }
    }
    if (body.tag_ids !== undefined) {
      const tagIds = parseTagIds(body.tag_ids);
      if (!tagIds) {
        return res.status(400).json({ success: false, message: 'Select up to 20 valid tags' });
      }
      body.tag_ids = tagIds;
    } else {
      body.tag_ids = [];
    }
    const data = {
      ...body,
      author_id: req.author.id,
      thumbnail_position_x: body.thumbnail_position_x ?? 50,
      thumbnail_position_y: body.thumbnail_position_y ?? 50,
      status: 'draft',
      content: sanitize(body.content),
    };
    const article = await newsModel.create(data);
    await logActivity(null, 'create', 'news', article.id, data, req.author.id);
    res.status(201).json({ success: true, data: article });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ success: false, message: err.message });
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateAuthor = async (req, res) => {
  try {
    const existing = await newsModel.getById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }
    if (existing.author_id !== req.author.id) {
      return res.status(403).json({ success: false, message: 'You can only edit your own articles' });
    }
    if (existing.status === 'deleted') {
      return res.status(409).json({ success: false, message: 'Restore this article before editing it' });
    }
    const data = { ...req.body };
    delete data.author_id;
    for (const key of ['thumbnail_position_x', 'thumbnail_position_y']) {
      if (data[key] !== undefined && !isValidThumbnailPosition(data[key])) {
        return res.status(400).json({ success: false, message: 'Thumbnail position must be an integer from 0 to 100' });
      }
    }
    if (data.tag_ids !== undefined) {
      const tagIds = parseTagIds(data.tag_ids);
      if (!tagIds) {
        return res.status(400).json({ success: false, message: 'Select up to 20 valid tags' });
      }
      data.tag_ids = tagIds;
    }
    if (data.content !== undefined) data.content = sanitize(data.content);
    const article = await newsModel.update(req.params.id, data);
    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }
    await logActivity(null, 'update', 'news', req.params.id, data, req.author.id);
    res.json({ success: true, data: article });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ success: false, message: err.message });
    res.status(500).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const existing = await newsModel.getById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }
    if (existing.status === 'deleted') {
      return res.status(409).json({ success: false, message: 'Restore this article before editing it' });
    }
    const data = { ...req.body };
    for (const key of ['thumbnail_position_x', 'thumbnail_position_y']) {
      if (data[key] !== undefined && !isValidThumbnailPosition(data[key])) {
        return res.status(400).json({ success: false, message: 'Thumbnail position must be an integer from 0 to 100' });
      }
    }
    if (data.tag_ids !== undefined) {
      const tagIds = parseTagIds(data.tag_ids);
      if (!tagIds) {
        return res.status(400).json({ success: false, message: 'Select up to 20 valid tags' });
      }
      data.tag_ids = tagIds;
    }
    if (data.content !== undefined) data.content = sanitize(data.content);
    const article = await newsModel.update(req.params.id, data);
    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }
    await logActivity(req.admin.id, 'update', 'news', req.params.id, data);
    res.json({ success: true, data: article });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ success: false, message: err.message });
    res.status(500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const article = await newsModel.getById(req.params.id);
    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }
    if (article.status === 'deleted') {
      return res.status(409).json({ success: false, message: 'Article is already in the recycle bin' });
    }
    await newsModel.remove(req.params.id);
    await logActivity(req.admin.id, 'delete', 'news', req.params.id, { title: article.title });
    res.json({ success: true, message: 'Article moved to the recycle bin' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const publish = async (req, res) => {
  try {
    const article = await newsModel.getById(req.params.id);
    if (!article) return res.status(404).json({ success: false, message: 'Article not found' });
    if (article.status === 'deleted') {
      return res.status(409).json({ success: false, message: 'Restore this article before publishing it' });
    }
    const updated = await newsModel.publish(req.params.id);
    await logActivity(req.admin.id, 'publish', 'news', req.params.id, { title: article.title });
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const archive = async (req, res) => {
  try {
    const article = await newsModel.getById(req.params.id);
    if (!article) return res.status(404).json({ success: false, message: 'Article not found' });
    if (article.status === 'deleted') {
      return res.status(409).json({ success: false, message: 'Restore this article before archiving it' });
    }
    const updated = await newsModel.archive(req.params.id);
    await logActivity(req.admin.id, 'archive', 'news', req.params.id, { title: article.title });
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const restore = async (req, res) => {
  try {
    const article = await newsModel.getById(req.params.id);
    if (!article) return res.status(404).json({ success: false, message: 'Article not found' });
    if (article.status !== 'deleted') {
      return res.status(409).json({ success: false, message: 'Article is not in the recycle bin' });
    }
    const updated = await newsModel.restore(req.params.id);
    await logActivity(req.admin.id, 'restore', 'news', req.params.id, { title: article.title });
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getFeatured = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const data = await newsModel.getFeatured(limit);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const search = async (req, res) => {
  try {
    const { q, category, tag, page, limit } = req.query;
    const result = await newsModel.search({ q, category, tag, page, limit });
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getAll,
  getAllAdmin,
  getBySlug,
  getById,
  create,
  createAuthor,
  update,
  updateAuthor,
  remove,
  publish,
  archive,
  restore,
  getFeatured,
  search,
};
