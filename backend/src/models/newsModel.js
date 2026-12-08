const { pool } = require('../config/database');

const getAll = async ({ page = 1, limit = 10, status = 'published' }) => {
  const offset = (page - 1) * limit;
  const params = [];
  let where = 'WHERE c.is_active = 1';
  if (status) {
    where += ' AND n.status = ?';
    params.push(status);
  }
  where += ' AND n.published_at <= NOW()';
  const countSql = `SELECT COUNT(*) AS total FROM news n JOIN categories c ON n.category_id = c.id ${where}`;
  const [countRows] = await pool.query(countSql, params);
  const total = countRows[0].total;

  const sql = `
    SELECT n.*, c.name AS category_name, c.slug AS category_slug, a.name AS author_name, a.avatar AS author_avatar
    FROM news n
    JOIN categories c ON n.category_id = c.id
    JOIN authors a ON n.author_id = a.id
    ${where}
    ORDER BY n.published_at DESC
    LIMIT ? OFFSET ?
  `;
  const [rows] = await pool.query(sql, [...params, parseInt(limit), parseInt(offset)]);
  return { data: rows, page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / limit) };
};

const getAllAdmin = async ({
  page = 1,
  limit = 20,
  status,
  q,
  category_id,
  author_id,
  from_date,
  to_date,
  sort = 'updated',
}) => {
  const currentPage = Math.max(parseInt(page, 10) || 1, 1);
  const pageSize = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
  const offset = (currentPage - 1) * pageSize;
  const params = [];
  let where = 'WHERE 1=1';

  if (status && status !== 'all') {
    where += ' AND n.status = ?';
    params.push(status);
  }
  if (q) {
    where += ' AND (n.title LIKE ? OR n.subtitle LIKE ? OR n.slug LIKE ?)';
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  if (category_id) {
    where += ' AND n.category_id = ?';
    params.push(category_id);
  }
  if (author_id) {
    where += ' AND n.author_id = ?';
    params.push(author_id);
  }
  if (from_date) {
    where += ' AND DATE(COALESCE(n.published_at, n.created_at)) >= ?';
    params.push(from_date);
  }
  if (to_date) {
    where += ' AND DATE(COALESCE(n.published_at, n.created_at)) <= ?';
    params.push(to_date);
  }

  const sortOrders = {
    updated: 'n.updated_at DESC',
    newest: 'n.created_at DESC',
    oldest: 'n.created_at ASC',
    title_asc: 'n.title ASC',
    title_desc: 'n.title DESC',
    popular: 'n.read_count DESC',
    published: 'n.published_at DESC',
  };
  const orderBy = sortOrders[sort] || sortOrders.updated;

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM news n
     JOIN categories c ON n.category_id = c.id
     JOIN authors a ON n.author_id = a.id
     ${where}`,
    params
  );
  const total = countRows[0].total;
  const sql = `
    SELECT n.*, c.name AS category_name, c.slug AS category_slug, a.name AS author_name, a.avatar AS author_avatar
    FROM news n
    JOIN categories c ON n.category_id = c.id
    JOIN authors a ON n.author_id = a.id
    ${where}
    ORDER BY ${orderBy}
    LIMIT ? OFFSET ?
  `;
  const [rows] = await pool.query(sql, [...params, pageSize, offset]);
  return {
    data: rows,
    page: currentPage,
    limit: pageSize,
    total,
    totalPages: Math.max(Math.ceil(total / pageSize), 1),
  };
};

const getBySlug = async (slug) => {
  const sql = `
    SELECT n.*, c.name AS category_name, c.slug AS category_slug, a.name AS author_name, a.bio AS author_bio, a.avatar AS author_avatar
    FROM news n
    JOIN categories c ON n.category_id = c.id
    JOIN authors a ON n.author_id = a.id
    WHERE n.slug = ? AND n.status = 'published' AND n.published_at <= NOW()
  `;
  const [rows] = await pool.query(sql, [slug]);
  if (!rows[0]) return null;
  const [tags] = await pool.query(
    `SELECT t.id, t.name, t.slug
     FROM tags t
     JOIN news_tags nt ON nt.tag_id = t.id
     WHERE nt.news_id = ?
     ORDER BY t.name ASC`,
    [rows[0].id]
  );
  return { ...rows[0], tags };
};

const getById = async (id) => {
  const sql = 'SELECT * FROM news WHERE id = ?';
  const [rows] = await pool.query(sql, [id]);
  if (!rows[0]) return null;
  const [tags] = await pool.query('SELECT tag_id FROM news_tags WHERE news_id = ? ORDER BY tag_id', [id]);
  return { ...rows[0], tag_ids: tags.map((tag) => tag.tag_id) };
};

const replaceTags = async (connection, newsId, tagIds) => {
  const uniqueTagIds = [...new Set(tagIds)];
  if (uniqueTagIds.length) {
    const [existingTags] = await connection.query(
      `SELECT id FROM tags WHERE id IN (${uniqueTagIds.map(() => '?').join(',')})`,
      uniqueTagIds
    );
    if (existingTags.length !== uniqueTagIds.length) {
      const error = new Error('One or more selected tags do not exist');
      error.status = 400;
      throw error;
    }
  }
  await connection.query('DELETE FROM news_tags WHERE news_id = ?', [newsId]);
  for (const tagId of uniqueTagIds) {
    await connection.query('INSERT INTO news_tags (news_id, tag_id) VALUES (?, ?)', [newsId, tagId]);
  }
};

const create = async (data) => {
  const sql = `
    INSERT INTO news (title, subtitle, slug, content, featured_image, thumbnail_position_x, thumbnail_position_y, category_id, author_id, status, is_featured, is_breaking, seo_title, seo_description, published_at, scheduled_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;
  const connection = await pool.getConnection();
  let articleId;
  try {
    await connection.beginTransaction();
    const [result] = await connection.query(sql, [
      data.title, data.subtitle || null, data.slug, data.content || '',
      data.featured_image || null, data.thumbnail_position_x ?? 50, data.thumbnail_position_y ?? 50,
      data.category_id, data.author_id,
      data.status || 'draft', data.is_featured ? 1 : 0, data.is_breaking ? 1 : 0,
      data.seo_title || null, data.seo_description || null,
      data.published_at || (data.status === 'published' ? new Date() : null), data.scheduled_at || null,
    ]);
    articleId = result.insertId;
    await replaceTags(connection, articleId, data.tag_ids || []);
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  return getById(articleId);
};

const update = async (id, data) => {
  const fields = [];
  const values = [];
  const publishNow = data.status === 'published' && !data.published_at;
  const allowed = ['title', 'subtitle', 'slug', 'content', 'featured_image', 'thumbnail_position_x', 'thumbnail_position_y', 'category_id', 'author_id', 'status', 'is_featured', 'is_breaking', 'seo_title', 'seo_description', 'published_at', 'scheduled_at'];
  for (const key of allowed) {
    if (key === 'published_at' && publishNow) continue;
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(data[key]);
    }
  }
  if (publishNow) {
    fields.push('published_at = COALESCE(published_at, UTC_TIMESTAMP())');
  }
  const hasTagUpdates = Object.prototype.hasOwnProperty.call(data, 'tag_ids');
  if (fields.length === 0 && !hasTagUpdates) return getById(id);

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    if (fields.length) {
      values.push(id);
      await connection.query(`UPDATE news SET ${fields.join(', ')} WHERE id = ?`, values);
    }
    if (hasTagUpdates) {
      await replaceTags(connection, id, data.tag_ids);
    }
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  return getById(id);
};

const remove = async (id) => {
  await pool.query(
    `UPDATE news
     SET restore_status = IF(status = 'deleted', restore_status, status),
         status = 'deleted',
         deleted_at = COALESCE(deleted_at, UTC_TIMESTAMP())
     WHERE id = ?`,
    [id]
  );
};

const archive = async (id) => {
  await pool.query(
    `UPDATE news
     SET status = 'archived', restore_status = NULL, deleted_at = NULL, scheduled_at = NULL
     WHERE id = ? AND status <> 'deleted'`,
    [id]
  );
  return getById(id);
};

const publish = async (id) => {
  await pool.query(
    `UPDATE news
     SET status = 'published', published_at = COALESCE(published_at, UTC_TIMESTAMP()),
         scheduled_at = NULL, restore_status = NULL, deleted_at = NULL
     WHERE id = ? AND status <> 'deleted'`,
    [id]
  );
  return getById(id);
};

const restore = async (id) => {
  await pool.query(
    `UPDATE news
     SET status = COALESCE(restore_status, 'draft'), restore_status = NULL, deleted_at = NULL
     WHERE id = ? AND status = 'deleted'`,
    [id]
  );
  return getById(id);
};

const incrementReadCount = async (id) => {
  await pool.query('UPDATE news SET read_count = read_count + 1 WHERE id = ?', [id]);
};

const publishDueScheduled = async () => {
  await pool.query(`
    UPDATE news
    SET status = 'published', published_at = scheduled_at, scheduled_at = NULL
    WHERE status = 'scheduled' AND scheduled_at IS NOT NULL AND scheduled_at <= UTC_TIMESTAMP()
  `);
};

const getFeatured = async (limit = 5) => {
  const sql = `
    SELECT n.*, c.name AS category_name, c.slug AS category_slug, a.name AS author_name, a.avatar AS author_avatar
    FROM news n
    JOIN categories c ON n.category_id = c.id
    JOIN authors a ON n.author_id = a.id
    WHERE n.status = 'published' AND n.is_featured = 1 AND n.published_at <= NOW()
    ORDER BY n.published_at DESC
    LIMIT ?
  `;
  const [rows] = await pool.query(sql, [limit]);
  return rows;
};

const search = async ({ q, category, tag, page = 1, limit = 10 }) => {
  const offset = (page - 1) * limit;
  const params = [];
  let where = 'WHERE n.status = \'published\' AND n.published_at <= NOW() AND c.is_active = 1';
  if (q) {
    where += ` AND (MATCH(n.title, n.subtitle, n.content) AGAINST (? IN NATURAL LANGUAGE MODE) OR t.name LIKE ?)`;
    params.push(q, `%${q}%`);
  }
  if (category) {
    where += ` AND c.slug = ?`;
    params.push(category);
  }
  if (tag) {
    where += ` AND t.slug = ?`;
    params.push(tag);
  }

  const countSql = `
    SELECT COUNT(DISTINCT n.id) AS total
    FROM news n
    JOIN categories c ON n.category_id = c.id
    LEFT JOIN news_tags nt ON nt.news_id = n.id
    LEFT JOIN tags t ON t.id = nt.tag_id
    ${where}
  `;
  const [countRows] = await pool.query(countSql, params);
  const total = countRows[0].total;

  const sql = `
    SELECT DISTINCT n.*, c.name AS category_name, c.slug AS category_slug, a.name AS author_name, a.avatar AS author_avatar
    FROM news n
    JOIN categories c ON n.category_id = c.id
    JOIN authors a ON n.author_id = a.id
    LEFT JOIN news_tags nt ON nt.news_id = n.id
    LEFT JOIN tags t ON t.id = nt.tag_id
    ${where}
    ORDER BY n.published_at DESC
    LIMIT ? OFFSET ?
  `;
  const [rows] = await pool.query(sql, [...params, parseInt(limit), parseInt(offset)]);
  return { data: rows, page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / limit) };
};

module.exports = {
  getAll,
  getAllAdmin,
  getBySlug,
  getById,
  create,
  update,
  remove,
  archive,
  publish,
  restore,
  incrementReadCount,
  publishDueScheduled,
  getFeatured,
  search,
};
