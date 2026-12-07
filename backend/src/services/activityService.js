const { pool } = require('../config/database');

const logActivity = async (adminId, action, entityType, entityId, details, authorId) => {
  try {
    await pool.query(
      'INSERT INTO activity_logs (admin_id, author_id, action, entity_type, entity_id, details) VALUES (?, ?, ?, ?, ?, ?)',
      [adminId, authorId || null, action, entityType, entityId, details ? JSON.stringify(details) : null]
    );
  } catch (err) {
    console.error('Activity log error:', err.message);
  }
};

module.exports = { logActivity };
