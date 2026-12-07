const { pool } = require('../config/database');

const getAll = async ({ story_id, status } = {}) => {
  let where = 'WHERE 1=1';
  const params = [];
  if (story_id) {
    where += ' AND story_id = ?';
    params.push(story_id);
  }
  if (status) {
    where += ' AND status = ?';
    params.push(status);
  }
  const [rows] = await pool.query(
    `SELECT *, thumbnail_position_x, thumbnail_position_y FROM seasons ${where} ORDER BY season_number ASC, title ASC`,
    params
  );
  return rows;
};

const getById = async (id) => {
  const [rows] = await pool.query('SELECT *, thumbnail_position_x, thumbnail_position_y FROM seasons WHERE id = ?', [id]);
  return rows[0] || null;
};

const getBySlug = async (slug) => {
  const [rows] = await pool.query('SELECT *, thumbnail_position_x, thumbnail_position_y FROM seasons WHERE slug = ?', [slug]);
  return rows[0] || null;
};

const create = async (data) => {
  const [result] = await pool.query(
    `INSERT INTO seasons
     (story_id, season_number, title, slug, description, thumbnail, thumbnail_position_x, thumbnail_position_y, status, sort_order, seo_title, seo_description)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.story_id, data.season_number, data.title, data.slug, data.description || null,
      data.thumbnail || null, data.thumbnail_position_x || 50, data.thumbnail_position_y || 50,
      data.status || 'draft', data.sort_order || 0,
      data.seo_title || null, data.seo_description || null,
    ]
  );
  return getById(result.insertId);
};

const update = async (id, data) => {
  const fields = [];
  const values = [];
  const allowed = [
    'story_id', 'season_number', 'title', 'slug', 'description', 'thumbnail',
    'thumbnail_position_x', 'thumbnail_position_y', 'status', 'sort_order', 'seo_title', 'seo_description',
  ];
  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(data[key]);
    }
  }
  if (fields.length === 0) return getById(id);
  values.push(id);
  await pool.query(`UPDATE seasons SET ${fields.join(', ')} WHERE id = ?`, values);
  return getById(id);
};

const remove = async (id) => {
  await pool.query('DELETE FROM seasons WHERE id = ?', [id]);
};

module.exports = { getAll, getById, getBySlug, create, update, remove };
