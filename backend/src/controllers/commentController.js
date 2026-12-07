const commentModel = require('../models/commentModel');
const newsModel = require('../models/newsModel');
const { logActivity } = require('../services/activityService');

const create = async (req, res) => {
  const newsId = Number(req.body?.news_id);
  const guestName = typeof req.body?.guest_name === 'string' ? req.body.guest_name.trim() : '';
  const guestEmail = typeof req.body?.guest_email === 'string' ? req.body.guest_email.trim() : '';
  const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';

  if (!Number.isSafeInteger(newsId) || newsId <= 0) {
    return res.status(400).json({ success: false, message: 'A valid article is required' });
  }
  if (!guestName || guestName.length > 100) {
    return res.status(400).json({ success: false, message: 'Name is required and must be 100 characters or fewer' });
  }
  if (guestEmail.length > 150 || (guestEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail))) {
    return res.status(400).json({ success: false, message: 'Enter a valid email address of 150 characters or fewer' });
  }
  if (!content || content.length > 5000) {
    return res.status(400).json({ success: false, message: 'Comment is required and must be 5000 characters or fewer' });
  }

  try {
    const comment = await commentModel.create({
      news_id: newsId,
      guest_name: guestName,
      guest_email: guestEmail || null,
      content,
    });
    res.status(201).json({ success: true, data: comment });
  } catch (err) {
    console.error('Comment creation failed:', err.message);
    res.status(500).json({ success: false, message: 'Failed to post comment' });
  }
};

const getByNews = async (req, res) => {
  try {
    let newsId = req.params.newsId;
    if (!/^\d+$/.test(newsId)) {
      const article = await newsModel.getBySlug(req.params.slug);
      if (!article) {
        return res.status(404).json({ success: false, message: 'Article not found' });
      }
      newsId = article.id;
    }
    const data = await commentModel.getByNews(newsId, 'approved');
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getAllAdmin = async (req, res) => {
  try {
    const { status, page, limit } = req.query;
    const allowedStatuses = ['all', 'pending', 'approved', 'rejected', 'spam'];
    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid comment status filter' });
    }
    const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 200) : '';
    const result = await commentModel.getAllAdmin({ status, page, limit, q });
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'approved', 'rejected', 'spam'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    const comment = await commentModel.updateStatus(req.params.id, status);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }
    await logActivity(req.admin.id, status, 'comment', req.params.id, { status });
    res.json({ success: true, data: comment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const removed = await commentModel.remove(req.params.id);
    if (!removed) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }
    await logActivity(req.admin.id, 'delete', 'comment', req.params.id, {});
    res.json({ success: true, message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { create, getByNews, getAllAdmin, updateStatus, remove };
