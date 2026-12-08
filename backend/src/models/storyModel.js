const { pool } = require('../config/database');

const getAll = async ({ category_id, status, author_id } = {}) => {
  let where = 'WHERE 1=1';
  const params = [];
  if (category_id) {
    where += ' AND category_id = ?';
    params.push(category_id);
  }
  if (status) {
    where += ' AND status = ?';
    params.push(status);
  }
  if (author_id) {
    where += ' AND author_id = ?';
    params.push(author_id);
  }
  const [rows] = await pool.query(
    `    SELECT s.*, a.name AS author_name, a.email AS author_email, a.avatar AS author_avatar,
      s.thumbnail AS featured_image, 
      s.thumbnail_position_x, 
      s.thumbnail_position_y,
      COALESCE((
        SELECT COUNT(*) 
        FROM episodes e 
        WHERE e.story_id = s.id AND e.status = 'published'
      ), 0) AS episodes_count
    FROM stories s
    LEFT JOIN authors a ON s.author_id = a.id
    ${where} ORDER BY s.sort_order ASC, s.title ASC`,
    params
  );
  return rows;
};

const getById = async (id) => {
  const [rows] = await pool.query(
    `    SELECT s.*, a.name AS author_name, a.email AS author_email, a.avatar AS author_avatar,
      s.thumbnail AS featured_image, 
      s.thumbnail_position_x, 
      s.thumbnail_position_y,
      COALESCE((
        SELECT COUNT(*) 
        FROM episodes e 
        WHERE e.story_id = s.id AND e.status = 'published'
      ), 0) AS episodes_count
    FROM stories s
    LEFT JOIN authors a ON s.author_id = a.id
    WHERE s.id = ?`,
    [id]
  );
  return rows[0] || null;
};

const getBySlug = async (slug) => {
  const [rows] = await pool.query('SELECT *, thumbnail_position_x, thumbnail_position_y FROM stories WHERE slug = ?', [slug]);
  return rows[0] || null;
};

const create = async (data) => {
  const [result] = await pool.query(
    `INSERT INTO stories
     (author_id, category_id, title, slug, description, thumbnail, thumbnail_position_x, thumbnail_position_y, status, sort_order, seo_title, seo_description)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.author_id || null, data.category_id, data.title, data.slug, data.description || null,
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
    'category_id', 'title', 'slug', 'description', 'thumbnail', 
    'thumbnail_position_x', 'thumbnail_position_y', 'status',
    'sort_order', 'seo_title', 'seo_description', 'author_id',
  ];
  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(data[key]);
    }
  }
  if (fields.length === 0) return getById(id);
  values.push(id);
  await pool.query(`UPDATE stories SET ${fields.join(', ')} WHERE id = ?`, values);
  return getById(id);
};

const remove = async (id) => {
  await pool.query('DELETE FROM stories WHERE id = ?', [id]);
};

module.exports = { getAll, getById, getBySlug, create, update, remove };
