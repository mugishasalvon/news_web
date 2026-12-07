const { pool } = require('../config/database');

const getSections = async () => {
  const [sections] = await pool.query(
    'SELECT id, section_key, title, is_enabled, sort_order, article_limit FROM homepage_sections ORDER BY sort_order ASC, id ASC'
  );
  return sections;
};

const getAdmin = async () => {
  const sections = await getSections();
  return Promise.all(sections.map(async (section) => {
    if (section.section_key === 'latest') {
      return { ...section, article_ids: [] };
    }
    const [articles] = await pool.query(
      'SELECT news_id FROM homepage_section_articles WHERE section_id = ? ORDER BY sort_order ASC',
      [section.id]
    );
    return { ...section, article_ids: articles.map((article) => article.news_id) };
  }));
};

const getSectionArticles = async (section) => {
  const selected = section.section_key === 'latest'
    ? []
    : (await pool.query(
      'SELECT news_id FROM homepage_section_articles WHERE section_id = ? ORDER BY sort_order ASC',
      [section.id]
    ))[0];
  const selectedIds = selected.map((article) => article.news_id);
  const params = [];
  let where = "WHERE n.status = 'published' AND n.published_at <= UTC_TIMESTAMP() AND c.is_active = 1";
  let orderBy = 'n.published_at DESC';

  if (section.section_key === 'latest') {
    orderBy = 'n.published_at DESC, n.id DESC';
  } else if (selectedIds.length) {
    where += ` AND n.id IN (${selectedIds.map(() => '?').join(',')})`;
    params.push(...selectedIds);
    orderBy = `FIELD(n.id, ${selectedIds.map(() => '?').join(',')})`;
    params.push(...selectedIds);
  } else if (section.section_key === 'featured') {
    orderBy = 'n.is_featured DESC, n.published_at DESC';
  } else if (section.section_key === 'trending') {
    orderBy = 'n.read_count DESC, n.published_at DESC';
  } else if (section.section_key === 'recommended') {
    orderBy = 'n.is_featured DESC, n.read_count DESC';
  }

  const [articles] = await pool.query(
    `SELECT n.*, c.name AS category_name, c.slug AS category_slug, a.name AS author_name
     FROM news n
     JOIN categories c ON n.category_id = c.id
     JOIN authors a ON n.author_id = a.id
     ${where}
     ORDER BY ${orderBy}
     LIMIT ?`,
    [...params, section.article_limit]
  );
  return articles;
};

const getPublic = async () => {
  const sections = await getSections();
  const enabledSections = sections.filter((section) => Number(section.is_enabled));
  return Promise.all(enabledSections.map(async (section) => ({
    ...section,
    articles: await getSectionArticles(section),
  })));
};

const updateSections = async (sections) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    for (const section of sections) {
      const [existing] = await connection.query(
        'SELECT id, section_key FROM homepage_sections WHERE id = ? FOR UPDATE',
        [section.id]
      );
      if (!existing.length) {
        const error = new Error(`Homepage section ${section.id} was not found`);
        error.status = 404;
        throw error;
      }

      await connection.query(
        `UPDATE homepage_sections
         SET title = ?, is_enabled = ?, sort_order = ?, article_limit = ?
         WHERE id = ?`,
        [section.title.trim(), section.is_enabled ? 1 : 0, section.sort_order, section.article_limit, section.id]
      );
      await connection.query('DELETE FROM homepage_section_articles WHERE section_id = ?', [section.id]);

      if (existing[0].section_key === 'latest') continue;

      for (const [index, articleId] of section.article_ids.entries()) {
        const [publishedArticle] = await connection.query(
          "SELECT id FROM news WHERE id = ? AND status = 'published' AND published_at <= UTC_TIMESTAMP()",
          [articleId]
        );
        if (!publishedArticle.length) {
          const error = new Error(`Article ${articleId} is not currently published`);
          error.status = 400;
          throw error;
        }
        await connection.query(
          'INSERT INTO homepage_section_articles (section_id, news_id, sort_order) VALUES (?, ?, ?)',
          [section.id, articleId, index]
        );
      }
    }
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  return getAdmin();
};

module.exports = { getAdmin, getPublic, updateSections };
