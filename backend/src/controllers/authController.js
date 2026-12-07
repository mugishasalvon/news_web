const { pool } = require('../config/database');
const { generateToken } = require('../services/tokenService');
const { hashPassword, comparePassword } = require('../services/passwordService');
const { logActivity } = require('../services/activityService');

const loginLimiter = require('../middleware/rateLimiter').loginLimiter;

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }
    const [rows] = await pool.query('SELECT * FROM admins WHERE email = ?', [email]);
    const admin = rows[0];
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    const valid = await comparePassword(password, admin.password_hash);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    const token = generateToken({ id: admin.id, email: admin.email });
    res.cookie('token', token, {
      httpOnly: true,
      sameSite: 'Strict',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.json({ success: true, admin: { id: admin.id, name: admin.name, email: admin.email, avatar: admin.avatar } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const logout = (req, res) => {
  res.clearCookie('token', { path: '/', httpOnly: true, sameSite: 'Strict' });
  res.json({ success: true, message: 'Logged out' });
};

const me = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, name, email, avatar FROM admins WHERE id = ?', [req.admin.id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Admin not found' });
    }
    res.json({ success: true, admin: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateProfile = async (req, res) => {
  if (req.userType === 'author') {
    return res.status(403).json({ success: false, message: 'Authors are not allowed to modify admin profile' });
  }
  const { name, email, avatar } = req.body || {};
  const normalizedName = typeof name === 'string' ? name.trim() : '';
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (normalizedName.length < 2 || normalizedName.length > 100) {
    return res.status(400).json({ success: false, message: 'Name must be between 2 and 100 characters' });
  }
  if (normalizedEmail.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return res.status(400).json({ success: false, message: 'Provide a valid email address' });
  }
  if (
    avatar !== undefined &&
    avatar !== null &&
    avatar !== '' &&
    (typeof avatar !== 'string' || !/^\/uploads\/admins\/[A-Za-z0-9_-]+\.(jpg|jpeg|png|webp)$/i.test(avatar))
  ) {
    return res.status(400).json({ success: false, message: 'Profile image must be uploaded to the admin media folder' });
  }

  try {
    const [existingEmail] = await pool.query(
      'SELECT id FROM admins WHERE email = ? AND id <> ?',
      [normalizedEmail, req.admin.id]
    );
    if (existingEmail.length) {
      return res.status(409).json({ success: false, message: 'That email address is already in use' });
    }

    const values = [normalizedName, normalizedEmail];
    let updateSql = 'UPDATE admins SET name = ?, email = ?';
    if (avatar !== undefined) {
      updateSql += ', avatar = ?';
      values.push(avatar || null);
    }
    values.push(req.admin.id);
    await pool.query(`${updateSql} WHERE id = ?`, values);

    const admin = { id: req.admin.id, name: normalizedName, email: normalizedEmail, avatar: avatar || null };
    if (avatar === undefined) {
      const [rows] = await pool.query('SELECT avatar FROM admins WHERE id = ?', [req.admin.id]);
      admin.avatar = rows[0]?.avatar || null;
    }
    await logActivity(req.admin.id, 'update', 'admin_profile', req.admin.id);
    res.json({ success: true, admin });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'That email address is already in use' });
    }
    console.error('Admin profile update failed:', error.message);
    res.status(500).json({ success: false, message: 'Failed to update admin profile' });
  }
};

const changePassword = async (req, res) => {
  if (req.userType === 'author') {
    return res.status(403).json({ success: false, message: 'Authors are not allowed to modify admin password' });
  }
  const { current_password: currentPassword, new_password: newPassword, confirm_password: confirmPassword } = req.body || {};
  if (typeof currentPassword !== 'string' || !currentPassword) {
    return res.status(400).json({ success: false, message: 'Current password is required' });
  }
  if (typeof newPassword !== 'string' || newPassword.length < 12 || newPassword.length > 128) {
    return res.status(400).json({ success: false, message: 'New password must be between 12 and 128 characters' });
  }
  if (newPassword !== confirmPassword) {
    return res.status(400).json({ success: false, message: 'New password confirmation does not match' });
  }

  try {
    const [rows] = await pool.query('SELECT password_hash FROM admins WHERE id = ?', [req.admin.id]);
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Admin not found' });
    }
    const currentMatches = await comparePassword(currentPassword, rows[0].password_hash);
    if (!currentMatches) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }
    if (await comparePassword(newPassword, rows[0].password_hash)) {
      return res.status(400).json({ success: false, message: 'Choose a password different from your current password' });
    }

    const passwordHash = await hashPassword(newPassword);
    await pool.query('UPDATE admins SET password_hash = ? WHERE id = ?', [passwordHash, req.admin.id]);
    await logActivity(req.admin.id, 'change_password', 'admin', req.admin.id);
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    console.error('Admin password change failed:', error.message);
    res.status(500).json({ success: false, message: 'Failed to change password' });
  }
};

const authorLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }
    const [rows] = await pool.query('SELECT * FROM authors WHERE email = ?', [email]);
    const author = rows[0];
    if (!author) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    if (!author.password_hash) {
      return res.status(403).json({ success: false, message: 'Account has no password set' });
    }
    if (author.is_active === 0) {
      return res.status(403).json({ success: false, message: 'Account is inactive' });
    }
    const valid = await comparePassword(password, author.password_hash);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    const token = generateToken({ id: author.id, email: author.email, type: 'author', role: author.role });
    res.cookie('token', token, {
      httpOnly: true,
      sameSite: 'Strict',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.json({ success: true, author: { id: author.id, name: author.name, email: author.email, avatar: author.avatar, role: author.role } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const authorLogout = (req, res) => {
  res.clearCookie('token', { path: '/', httpOnly: true, sameSite: 'Strict' });
  res.json({ success: true, message: 'Logged out' });
};

const authorMe = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, name, email, avatar, is_active, role FROM authors WHERE id = ?', [req.author.id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Author not found' });
    }
    res.json({ success: true, author: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const dashboard = async (req, res) => {
  try {
    const [[newsCounts], [commentCounts], [adCount], [authorCount], [categoryCount], [recentActivity]] = await Promise.all([
      pool.query('SELECT status, COUNT(*) AS total FROM news GROUP BY status'),
      pool.query('SELECT status, COUNT(*) AS total FROM comments GROUP BY status'),
      pool.query('SELECT COUNT(*) AS total FROM advertisements WHERE is_active = 1'),
      pool.query('SELECT COUNT(*) AS total FROM authors WHERE is_active = 1'),
      pool.query('SELECT COUNT(*) AS total FROM categories WHERE is_active = 1'),
      pool.query(
        `SELECT al.*, a.name AS admin_name
         FROM activity_logs al
         LEFT JOIN admins a ON al.admin_id = a.id
         ORDER BY al.created_at DESC LIMIT 10`
      ),
    ]);
    const newsByStatus = Object.fromEntries(newsCounts.map((row) => [row.status, Number(row.total)]));
    const commentsByStatus = Object.fromEntries(commentCounts.map((row) => [row.status, Number(row.total)]));
    res.json({
      success: true,
      stats: {
        publishedNews: newsByStatus.published || 0,
        draftNews: newsByStatus.draft || 0,
        scheduledNews: newsByStatus.scheduled || 0,
        archivedNews: newsByStatus.archived || 0,
        deletedNews: newsByStatus.deleted || 0,
        pendingComments: commentsByStatus.pending || 0,
        spamComments: commentsByStatus.spam || 0,
        activeAds: Number(adCount[0].total),
        activeAuthors: Number(authorCount[0].total),
        activeCategories: Number(categoryCount[0].total),
      },
      recentActivity,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { login, logout, me, updateProfile, changePassword, dashboard, loginLimiter, authorLogin, authorLogout, authorMe };
