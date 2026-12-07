const { pool } = require('../config/database');

const getOverview = async (req, res) => {
  const rangeDays = Number(req.query.range || 7);
  if (![7, 30, 90].includes(rangeDays)) {
    return res.status(400).json({ success: false, message: 'Analytics range must be 7, 30, or 90 days' });
  }
  try {
    const [allTimeViews] = await pool.query('SELECT COUNT(*) AS total FROM news_views');
    const [periodViews] = await pool.query(
      `SELECT COUNT(*) AS total FROM news_views
       WHERE viewed_at >= DATE_SUB(UTC_TIMESTAMP(), INTERVAL ${rangeDays} DAY)`
    );
    const [byDay] = await pool.query(`
      SELECT DATE(viewed_at) AS date, COUNT(*) AS views
      FROM news_views
      WHERE viewed_at >= DATE_SUB(UTC_TIMESTAMP(), INTERVAL ${rangeDays} DAY)
      GROUP BY DATE(viewed_at)
      ORDER BY date ASC
    `);
    const [topArticles] = await pool.query(`
      SELECT n.id, n.title, n.slug, COUNT(v.id) AS views
      FROM news_views v
      JOIN news n ON n.id = v.news_id
      WHERE v.viewed_at >= DATE_SUB(UTC_TIMESTAMP(), INTERVAL ${rangeDays} DAY)
        AND n.status = 'published'
      GROUP BY n.id, n.title, n.slug
      ORDER BY views DESC, n.title ASC
      LIMIT 10
    `);
    const [adStats] = await pool.query(
      'SELECT COALESCE(SUM(impressions), 0) AS impressions, COALESCE(SUM(clicks), 0) AS clicks FROM advertisements'
    );
    const impressions = Number(adStats[0].impressions);
    const clicks = Number(adStats[0].clicks);
    res.json({
      success: true,
      data: {
        rangeDays,
        totalViews: Number(allTimeViews[0].total),
        periodViews: Number(periodViews[0].total),
        byDay,
        topArticles,
        ads: { impressions, clicks, clickThroughRate: impressions ? (clicks / impressions) * 100 : 0 },
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getOverview };
