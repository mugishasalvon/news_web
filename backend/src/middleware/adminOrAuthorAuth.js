const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

module.exports = async (req, res, next) => {
  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'change_this_secret_in_production');
    req.admin = { id: decoded.id, email: decoded.email };
    req.userType = decoded.type === 'author' ? 'author' : 'admin';
    if (decoded.type === 'author') {
      const [rows] = await pool.query('SELECT id, email, role, is_active FROM authors WHERE id = ?', [decoded.id]);
      if (!rows.length) {
        return res.status(404).json({ success: false, message: 'Author not found' });
      }
      req.author = { id: rows[0].id, email: rows[0].email, role: rows[0].role, is_active: rows[0].is_active };
      if (rows[0].is_active === 0) {
        return res.status(403).json({ success: false, message: 'Account is inactive' });
      }
    }
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};
