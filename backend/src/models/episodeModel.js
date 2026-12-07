const { pool } = require('../config/database');

const getAll = async ({ season_id, story_id, status, author_id } = {}) => {
  let where = 'WHERE 1=1';
  const params = [];
  if (season_id) {
    where += ' AND season_id = ?';
    params.push(season_id);
  }
  if (story_id) {
    where += ' AND story_id = ?';
    params.push(story_id);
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
    `SELECT *, thumbnail_position_x, thumbnail_position_y FROM episodes ${where} ORDER BY episode_number ASC, title ASC`,
    params
  );
  return rows;
};

const getById = async (id) => {
  const [rows] = await pool.query('SELECT *, thumbnail_position_x, thumbnail_position_y FROM episodes WHERE id = ?', [id]);
  return rows[0] || null;
};

const getBySlug = async (slug) => {
  const [rows] = await pool.query('SELECT *, thumbnail_position_x, thumbnail_position_y FROM episodes WHERE slug = ?', [slug]);
  return rows[0] || null;
};

const create = async (data) => {
  const [result] = await pool.query(
    `INSERT INTO episodes
     (author_id, season_id, story_id, episode_number, title, slug, description, content, thumbnail, thumbnail_position_x, thumbnail_position_y, video_url, duration, status, sort_order, seo_title, seo_description, published_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.author_id || null, data.season_id || null, data.story_id || null, data.episode_number, data.title, data.slug, data.description || null,
      data.content || null, data.thumbnail || null, data.thumbnail_position_x || 50, data.thumbnail_position_y || 50,
      data.video_url || null, data.duration || null, data.status || 'draft', data.sort_order || 0,
      data.seo_title || null, data.seo_description || null, data.published_at || null,
    ]
  );
  return getById(result.insertId);
};

const update = async (id, data) => {
  const fields = [];
  const values = [];
  const allowed = [
    'author_id', 'season_id', 'story_id', 'episode_number', 'title', 'slug', 'description', 'content',
    'thumbnail', 'thumbnail_position_x', 'thumbnail_position_y', 'video_url', 'duration', 'status', 'sort_order', 'seo_title',
    'seo_description', 'published_at',
  ];
  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(data[key]);
    }
  }
  if (fields.length === 0) return getById(id);
  values.push(id);
  await pool.query(`UPDATE episodes SET ${fields.join(', ')} WHERE id = ?`, values);
  return getById(id);
};

const remove = async (id) => {
  await pool.query('DELETE FROM episodes WHERE id = ?', [id]);
};

module.exports = { getAll, getById, getBySlug, create, update, remove };
