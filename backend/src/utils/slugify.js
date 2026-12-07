const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/&/g, '-and-')
    .replace(/[\s\W-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

const makeUniqueSlug = async (baseSlug, pool, table = 'news', id = null) => {
  let slug = baseSlug;
  let counter = 1;
  while (true) {
    let sql = `SELECT id FROM ${table} WHERE slug = ?`;
    const params = [slug];
    if (id) {
      sql += ` AND id != ?`;
      params.push(id);
    }
    const [rows] = await pool.query(sql, params);
    if (rows.length === 0) return slug;
    slug = `${baseSlug}-${counter}`;
    counter += 1;
  }
};

module.exports = { slugify, makeUniqueSlug };
