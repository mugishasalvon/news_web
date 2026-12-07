const { pool } = require('../config/database');

const getAll = async () => {
  const [rows] = await pool.query(
    `SELECT id, name, bio, avatar, position, facebook_url, instagram_url, x_url, linkedin_url, youtube_url
     FROM authors WHERE is_active = 1 ORDER BY name ASC`
  );
  return rows;
};

const getAllAdmin = async () => {
  const [rows] = await pool.query('SELECT * FROM authors ORDER BY name ASC');
  return rows;
};

const getByEmail = async (email) => {
  const [rows] = await pool.query('SELECT * FROM authors WHERE email = ?', [email]);
  return rows[0] || null;
};

const getById = async (id) => {
  const [rows] = await pool.query('SELECT * FROM authors WHERE id = ?', [id]);
  return rows[0] || null;
};

const getPublicById = async (id) => {
  const [rows] = await pool.query(
    `SELECT id, name, bio, avatar, position, facebook_url, instagram_url, x_url, linkedin_url, youtube_url
     FROM authors WHERE id = ? AND is_active = 1`,
    [id]
  );
  return rows[0] || null;
};

const getNewsByAuthor = async (id, { page = 1, limit = 12 } = {}) => {
  const currentPage = Math.max(parseInt(page, 10) || 1, 1);
  const pageSize = Math.min(Math.max(parseInt(limit, 10) || 12, 1), 50);
  const offset = (currentPage - 1) * pageSize;
  const where = "WHERE n.author_id = ? AND n.status = 'published' AND n.published_at <= UTC_TIMESTAMP()";
  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM news n ${where}`,
    [id]
  );
  const [rows] = await pool.query(
    `SELECT n.*, c.name AS category_name, c.slug AS category_slug, a.name AS author_name
     FROM news n
     JOIN categories c ON n.category_id = c.id
     JOIN authors a ON n.author_id = a.id
     ${where}
     ORDER BY n.published_at DESC
     LIMIT ? OFFSET ?`,
    [id, pageSize, offset]
  );
  const total = Number(countRows[0].total);
  return { data: rows, page: currentPage, limit: pageSize, total, totalPages: Math.max(Math.ceil(total / pageSize), 1) };
};

const create = async (data) => {
  const [result] = await pool.query(
    `INSERT INTO authors
     (name, email, password_hash, bio, avatar, position, facebook_url, instagram_url, x_url, linkedin_url, youtube_url, is_active, role)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.name, data.email, data.password_hash || null, data.bio || null, data.avatar || null, data.position || null,
      data.facebook_url || null, data.instagram_url || null, data.x_url || null,
      data.linkedin_url || null, data.youtube_url || null, data.is_active !== false ? 1 : 0, data.role || 'news',
    ]
  );
  return getById(result.insertId);
};

const update = async (id, data) => {
  const fields = [];
  const values = [];
  const allowed = [
    'name', 'email', 'password_hash', 'bio', 'avatar', 'position', 'role',
    'facebook_url', 'instagram_url', 'x_url', 'linkedin_url', 'youtube_url', 'is_active',
  ];
  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(data[key]);
    }
  }
  if (fields.length === 0) return getById(id);
  values.push(id);
  await pool.query(`UPDATE authors SET ${fields.join(', ')} WHERE id = ?`, values);
  return getById(id);
};

const remove = async (id) => {
  await pool.query('DELETE FROM authors WHERE id = ?', [id]);
};

module.exports = { getAll, getAllAdmin, getByEmail, getById, getPublicById, getNewsByAuthor, create, update, remove };
