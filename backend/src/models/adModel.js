const { pool } = require('../config/database');

const getAll = async ({ position, isActive }) => {
  let where = 'WHERE 1=1';
  const params = [];
  if (position) {
    where += ' AND position = ?';
    params.push(position);
  }
  if (isActive !== undefined) {
    where += ' AND is_active = ?';
    params.push(isActive ? 1 : 0);
  }
  const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
  where += ` AND (starts_at IS NULL OR starts_at <= ?) AND (ends_at IS NULL OR ends_at >= ?)`;
  params.push(now, now);
  const [rows] = await pool.query(`SELECT * FROM advertisements ${where} ORDER BY RAND()`, params);
  return rows;
};

const getAllAdmin = async () => {
  const [rows] = await pool.query('SELECT * FROM advertisements ORDER BY created_at DESC');
  return rows;
};

const getById = async (id) => {
  const [rows] = await pool.query('SELECT * FROM advertisements WHERE id = ?', [id]);
  return rows[0] || null;
};

const create = async (data) => {
  const [result] = await pool.query(
    'INSERT INTO advertisements (title, image_url, link_url, position, is_active, starts_at, ends_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [data.title, data.image_url || null, data.link_url || null, data.position || 'sidebar', data.is_active !== false ? 1 : 0, data.starts_at || null, data.ends_at || null]
  );
  return getById(result.insertId);
};

const update = async (id, data) => {
  const fields = [];
  const values = [];
  const allowed = ['title', 'image_url', 'link_url', 'position', 'is_active', 'starts_at', 'ends_at'];
  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(data[key]);
    }
  }
  if (fields.length === 0) return getById(id);
  values.push(id);
  await pool.query(`UPDATE advertisements SET ${fields.join(', ')} WHERE id = ?`, values);
  return getById(id);
};

const remove = async (id) => {
  const [result] = await pool.query('DELETE FROM advertisements WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

const trackImpression = async (id) => {
  await pool.query('UPDATE advertisements SET impressions = impressions + 1 WHERE id = ?', [id]);
};

const trackClick = async (id) => {
  await pool.query('UPDATE advertisements SET clicks = clicks + 1 WHERE id = ?', [id]);
};

module.exports = { getAll, getAllAdmin, getById, create, update, remove, trackImpression, trackClick };
