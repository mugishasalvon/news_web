const { pool } = require('../config/database');

const getAll = async () => {
  const [rows] = await pool.query('SELECT * FROM tags ORDER BY name ASC');
  return rows;
};

const getBySlug = async (slug) => {
  const [rows] = await pool.query('SELECT * FROM tags WHERE slug = ?', [slug]);
  return rows[0] || null;
};

const create = async (data) => {
  const [result] = await pool.query(
    'INSERT INTO tags (name, slug) VALUES (?, ?)',
    [data.name, data.slug]
  );
  return { id: result.insertId, ...data };
};

const update = async (id, data) => {
  const fields = [];
  const values = [];
  const allowed = ['name', 'slug'];
  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(data[key]);
    }
  }
  if (fields.length === 0) return getById(id);
  values.push(id);
  await pool.query(`UPDATE tags SET ${fields.join(', ')} WHERE id = ?`, values);
  return { id, ...data };
};

const remove = async (id) => {
  await pool.query('DELETE FROM tags WHERE id = ?', [id]);
};

module.exports = { getAll, getBySlug, create, update, remove };
