const { pool } = require('../config/database');
const authorModel = require('../models/authorModel');
const { logActivity } = require('../services/activityService');
const { hashPassword } = require('../services/passwordService');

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

const getAuthorActivity = async (req, res) => {
  try {
    const { author_id, page = 1, limit = 50 } = req.query;
    const currentPage = Math.max(parseInt(page, 10) || 1, 1);
    const pageSize = Math.min(Math.max(parseInt(limit, 10) || 50, 1), 200);
    const offset = (currentPage - 1) * pageSize;
    const params = [];
    let where = '';
    if (author_id) {
      where = 'WHERE al.author_id = ?';
      params.push(author_id);
    }
    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM activity_logs al ${where}`,
      params
    );
    const [rows] = await pool.query(
      `SELECT al.id, al.action, al.entity_type, al.entity_id, al.details, al.created_at,
              a.id AS author_id, a.name AS author_name, a.email AS author_email,
              adm.id AS admin_id, adm.name AS admin_name
       FROM activity_logs al
       LEFT JOIN authors a ON al.author_id = a.id
       LEFT JOIN admins adm ON al.admin_id = adm.id
       ${where}
       ORDER BY al.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, pageSize, offset]
    );
    const total = Number(countRows[0].total);
    res.json({
      success: true,
      data: rows,
      page: currentPage,
      limit: pageSize,
      total,
      totalPages: Math.max(Math.ceil(total / pageSize), 1),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getMyActivity = async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const currentPage = Math.max(parseInt(page, 10) || 1, 1);
    const pageSize = Math.min(Math.max(parseInt(limit, 10) || 50, 1), 200);
    const offset = (currentPage - 1) * pageSize;
    const [countRows] = await pool.query(
      'SELECT COUNT(*) AS total FROM activity_logs WHERE author_id = ?',
      [req.author.id]
    );
    const [rows] = await pool.query(
      `SELECT al.id, al.action, al.entity_type, al.entity_id, al.details, al.created_at
       FROM activity_logs al
       WHERE al.author_id = ?
       ORDER BY al.created_at DESC
       LIMIT ? OFFSET ?`,
      [req.author.id, pageSize, offset]
    );
    const total = Number(countRows[0].total);
    res.json({
      success: true,
      data: rows,
      page: currentPage,
      limit: pageSize,
      total,
      totalPages: Math.max(Math.ceil(total / pageSize), 1),
    });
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

const setPassword = async (req, res) => {
  try {
    const { password } = req.body || {};
    if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
      return res.status(400).json({ success: false, message: 'Password must be between 8 and 128 characters' });
    }
    const author = await authorModel.getById(req.params.id);
    if (!author) {
      return res.status(404).json({ success: false, message: 'Author not found' });
    }
    const passwordHash = await hashPassword(password);
    await authorModel.update(req.params.id, { password_hash: passwordHash });
    await logActivity(req.admin.id, 'set_password', 'author', req.params.id, {});
    res.json({ success: true, message: 'Author password updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const setRole = async (req, res) => {
  try {
    const { role } = req.body || {};
    const validRoles = ['news', 'stories_episodes', 'full'];
    if (!role || !validRoles.includes(role)) {
      return res.status(400).json({ success: false, message: 'Role must be one of: news, stories_episodes, full' });
    }
    const author = await authorModel.getById(req.params.id);
    if (!author) {
      return res.status(404).json({ success: false, message: 'Author not found' });
    }
    await authorModel.update(req.params.id, { role });
    await logActivity(req.admin.id, 'set_role', 'author', req.params.id, { role });
    res.json({ success: true, message: `Author role set to ${role}` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateSelf = async (req, res) => {
  try {
    const { name, email, bio, avatar, position, facebook_url, instagram_url, x_url, linkedin_url, youtube_url } = req.body || {};
    const data = {};
    if (name !== undefined) data.name = name;
    if (email !== undefined) data.email = email;
    if (bio !== undefined) data.bio = bio;
    if (avatar !== undefined) data.avatar = avatar;
    if (position !== undefined) data.position = position;
    if (facebook_url !== undefined) data.facebook_url = facebook_url;
    if (instagram_url !== undefined) data.instagram_url = instagram_url;
    if (x_url !== undefined) data.x_url = x_url;
    if (linkedin_url !== undefined) data.linkedin_url = linkedin_url;
    if (youtube_url !== undefined) data.youtube_url = youtube_url;
    const author = await authorModel.update(req.author.id, data);
    await logActivity(null, 'update', 'author_profile', req.author.id, data, req.author.id);
    res.json({ success: true, data: author });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    if (req.userType === 'author') {
      return res.status(403).json({ success: false, message: 'Authors are not allowed to delete authors' });
    }
    await authorModel.remove(req.params.id);
    await logActivity(req.admin.id, 'delete', 'author', req.params.id, {});
    res.json({ success: true, message: 'Author deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, getAllAdmin, getAuthorActivity, getMyActivity, getById, getNewsByAuthor, create, update, setPassword, setRole, updateSelf, remove };
