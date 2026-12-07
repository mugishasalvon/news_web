const { pool } = require('../config/database');

const getByNews = async (newsId, status = 'approved') => {
  const fields = 'id, news_id, guest_name, content, created_at';
  const sql = status
    ? `SELECT ${fields} FROM comments WHERE news_id = ? AND status = ? ORDER BY created_at ASC`
    : `SELECT ${fields} FROM comments WHERE news_id = ? ORDER BY created_at DESC`;
  const params = status ? [newsId, status] : [newsId];
  const [rows] = await pool.query(sql, params);
  return rows;
};

const getAllAdmin = async ({ status, page = 1, limit = 20, q = '' }) => {
  const currentPage = Math.max(parseInt(page, 10) || 1, 1);
  const pageSize = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
  const offset = (currentPage - 1) * pageSize;
  let where = 'WHERE 1=1';
  const params = [];
  if (status && status !== 'all') {
    where += ' AND status = ?';
    params.push(status);
  }
  if (q) {
    where += ' AND (guest_name LIKE ? OR guest_email LIKE ? OR content LIKE ?)';
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM comments ${where}`, params);
  const total = countRows[0].total;
  const sql = `SELECT * FROM comments ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`;
  const [rows] = await pool.query(sql, [...params, pageSize, offset]);
  return { data: rows, page: currentPage, limit: pageSize, total, totalPages: Math.max(Math.ceil(total / pageSize), 1) };
};

const create = async (data) => {
  const [result] = await pool.query(
    'INSERT INTO comments (news_id, guest_name, guest_email, content, status) VALUES (?, ?, ?, ?, ?)',
    [data.news_id, data.guest_name, data.guest_email || null, data.content, 'approved']
  );
  const [rows] = await pool.query('SELECT * FROM comments WHERE id = ?', [result.insertId]);
  return rows[0];
};

const updateStatus = async (id, status) => {
  await pool.query('UPDATE comments SET status = ? WHERE id = ?', [status, id]);
  const [rows] = await pool.query('SELECT * FROM comments WHERE id = ?', [id]);
  return rows[0];
};

const remove = async (id) => {
  const [result] = await pool.query('DELETE FROM comments WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

module.exports = { getByNews, getAllAdmin, create, updateStatus, remove };
