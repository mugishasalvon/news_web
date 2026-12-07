const { pool } = require('../config/database');

const getTrending = async (limit = 10) => {
  const sql = `
    SELECT n.*, c.name AS category_name, c.slug AS category_slug, a.name AS author_name
    FROM news n
    JOIN categories c ON n.category_id = c.id
    JOIN authors a ON n.author_id = a.id
    WHERE n.status = 'published'
      AND n.published_at <= NOW()
      AND (
        n.read_count > 0
        OR EXISTS (SELECT 1 FROM news_views nv WHERE nv.news_id = n.id AND nv.viewed_at >= DATE_SUB(NOW(), INTERVAL 7 DAY))
      )
    ORDER BY n.read_count DESC, n.published_at DESC
    LIMIT ?
  `;
  const [rows] = await pool.query(sql, [limit]);
  return rows;
};

module.exports = { getTrending };
