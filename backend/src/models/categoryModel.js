const { pool } = require('../config/database');

const getAll = async () => {
  const [rows] = await pool.query(`
    SELECT c.*,
      COALESCE((
        SELECT SUM(n.read_count)
        FROM news n
        WHERE n.category_id = c.id
          AND n.status = 'published'
          AND n.published_at <= UTC_TIMESTAMP()
      ), 0) AS popularity
    FROM categories c
    WHERE c.is_active = 1
    ORDER BY popularity DESC, c.sort_order ASC, c.name ASC
  `);
  return rows;
};

const getAllAdmin = async () => {
  const [rows] = await pool.query('SELECT * FROM categories ORDER BY sort_order ASC, name ASC');
  return rows;
};

const getBySlug = async (slug) => {
  const [rows] = await pool.query('SELECT * FROM categories WHERE slug = ? AND is_active = 1', [slug]);
  return rows[0] || null;
};

const getById = async (id) => {
  const [rows] = await pool.query('SELECT * FROM categories WHERE id = ?', [id]);
  return rows[0] || null;
};

const create = async (data) => {
  const [result] = await pool.query(
    `INSERT INTO categories
     (name, slug, description, thumbnail, seo_title, seo_description, sort_order, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.name, data.slug, data.description || null, data.thumbnail || null,
      data.seo_title || null, data.seo_description || null, data.sort_order || 0,
      data.is_active !== false ? 1 : 0,
    ]
  );
  return getById(result.insertId);
};

const update = async (id, data) => {
  const fields = [];
  const values = [];
  const allowed = [
    'name', 'slug', 'description', 'thumbnail', 'seo_title', 'seo_description',
    'sort_order', 'is_active',
  ];
  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(data[key]);
    }
  }
  if (fields.length === 0) return getById(id);
  values.push(id);
  await pool.query(`UPDATE categories SET ${fields.join(', ')} WHERE id = ?`, values);
  return getById(id);
};

const remove = async (id) => {
  await pool.query('DELETE FROM categories WHERE id = ?', [id]);
};

const getNewsByCategory = async (slug, { page = 1, limit = 10 }) => {
  const offset = (page - 1) * limit;
  const countSql = `
    SELECT COUNT(*) AS total FROM news n
    JOIN categories c ON n.category_id = c.id
    WHERE c.slug = ? AND c.is_active = 1 AND n.status = 'published' AND n.published_at <= UTC_TIMESTAMP()
  `;
  const [countRows] = await pool.query(countSql, [slug]);
  const total = countRows[0].total;

  const sql = `
    SELECT n.*, c.name AS category_name, c.slug AS category_slug, a.name AS author_name
    FROM news n
    JOIN categories c ON n.category_id = c.id
    JOIN authors a ON n.author_id = a.id
    WHERE c.slug = ? AND c.is_active = 1 AND n.status = 'published' AND n.published_at <= UTC_TIMESTAMP()
    ORDER BY n.published_at DESC
    LIMIT ? OFFSET ?
  `;
  const [rows] = await pool.query(sql, [slug, parseInt(limit), parseInt(offset)]);
  return { data: rows, page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / limit) };
};

const reorder = async (items) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    for (const item of items) {
      await conn.query('UPDATE categories SET sort_order = ? WHERE id = ?', [item.sort_order, item.id]);
    }
    await conn.commit();
  } finally {
    conn.release();
  }
  return getAllAdmin();
};

module.exports = { getAll, getAllAdmin, getBySlug, getById, create, update, remove, getNewsByCategory, reorder };
