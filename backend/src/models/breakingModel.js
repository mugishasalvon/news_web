const { pool } = require('../config/database');

const getById = async (id) => {
  const [rows] = await pool.query(
    `SELECT bn.id, bn.news_id, bn.title, bn.is_active, bn.sort_order,
            bn.priority, bn.starts_at, bn.expires_at,
            n.slug, n.featured_image, n.status, n.published_at
     FROM breaking_news bn
     JOIN news n ON bn.news_id = n.id
     WHERE bn.id = ?`,
    [id]
  );
  return rows[0] || null;
};

const getAll = async () => {
  const sql = `
    SELECT bn.id, bn.news_id, bn.title, bn.is_active, bn.sort_order,
           bn.priority, bn.starts_at, bn.expires_at,
           n.slug, n.featured_image, n.status, n.published_at
    FROM breaking_news bn
    JOIN news n ON bn.news_id = n.id
    ORDER BY bn.priority DESC, bn.sort_order ASC, bn.id ASC
  `;
  const [rows] = await pool.query(sql);
  return rows;
};

const getActive = async () => {
  const sql = `
    SELECT bn.id, bn.news_id, bn.title, bn.sort_order, bn.priority,
           n.slug, n.featured_image
    FROM breaking_news bn
    JOIN news n ON bn.news_id = n.id
    WHERE bn.is_active = 1
      AND (bn.starts_at IS NULL OR bn.starts_at <= UTC_TIMESTAMP())
      AND (bn.expires_at IS NULL OR bn.expires_at > UTC_TIMESTAMP())
      AND n.status = 'published' AND n.published_at <= UTC_TIMESTAMP()
    ORDER BY bn.priority DESC, bn.sort_order ASC, bn.id ASC
  `;
  const [rows] = await pool.query(sql);
  return rows;
};

const create = async (data) => {
  const [articles] = await pool.query(
    "SELECT id FROM news WHERE id = ? AND status = 'published' AND published_at <= UTC_TIMESTAMP()",
    [data.news_id]
  );
  if (!articles.length) {
    const error = new Error('Breaking news must reference a currently published article');
    error.status = 400;
    throw error;
  }
  const [result] = await pool.query(
    `INSERT INTO breaking_news (news_id, title, is_active, sort_order, priority, starts_at, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      data.news_id, data.title, data.is_active ? 1 : 0, data.sort_order,
      data.priority, data.starts_at, data.expires_at,
    ]
  );
  return getById(result.insertId);
};

const update = async (id, data) => {
  const fields = [];
  const values = [];
  const allowed = ['news_id', 'title', 'is_active', 'sort_order', 'priority', 'starts_at', 'expires_at'];
  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(data[key]);
    }
  }
  if (fields.length === 0) {
    return getById(id);
  }
  if (data.news_id !== undefined) {
    const [articles] = await pool.query(
      "SELECT id FROM news WHERE id = ? AND status = 'published' AND published_at <= UTC_TIMESTAMP()",
      [data.news_id]
    );
    if (!articles.length) {
      const error = new Error('Breaking news must reference a currently published article');
      error.status = 400;
      throw error;
    }
  }
  values.push(id);
  await pool.query(`UPDATE breaking_news SET ${fields.join(', ')} WHERE id = ?`, values);
  return getById(id);
};

const remove = async (id) => {
  const [result] = await pool.query('DELETE FROM breaking_news WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

module.exports = { getAll, getActive, create, update, remove };
