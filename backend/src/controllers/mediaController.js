const { pool } = require('../config/database');
const { deleteFile } = require('../services/fileService');
const fs = require('fs');
const path = require('path');

const allowedTypes = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

const removeUploadedFile = async (filePath) => {
  try {
    await fs.promises.unlink(filePath);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.error('Failed to clean up rejected upload:', error.message);
    }
  }
};

const getAll = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT m.id, m.file_path AS url, m.file_path AS path, m.file_name AS name,
        m.file_size AS size, m.mime_type AS mime, m.uploaded_at AS createdAt,
        EXISTS(SELECT 1 FROM news WHERE featured_image = m.file_path) OR
        EXISTS(SELECT 1 FROM news WHERE social_image = m.file_path) OR
        EXISTS(SELECT 1 FROM news WHERE LOCATE(m.file_path, content) > 0) OR
        EXISTS(SELECT 1 FROM authors WHERE avatar = m.file_path) OR
        EXISTS(SELECT 1 FROM categories WHERE thumbnail = m.file_path) OR
        EXISTS(SELECT 1 FROM admins WHERE avatar = m.file_path) OR
        EXISTS(SELECT 1 FROM advertisements WHERE image_url = m.file_path) OR
        EXISTS(SELECT 1 FROM website_settings WHERE setting_value = m.file_path) AS is_used
       FROM media_files m
       ORDER BY m.uploaded_at DESC`
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error('Media list failed:', err.message);
    res.status(500).json({ success: false, message: 'Failed to load media' });
  }
};

const upload = async (req, res) => {
  const file = req.file;
  if (!file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }

  try {
    const { fileTypeFromFile } = await import('file-type');
    const detectedType = await fileTypeFromFile(file.path);
    const extension = path.extname(file.originalname).toLowerCase();
    if (!detectedType || detectedType.mime !== allowedTypes[extension] || detectedType.mime !== file.mimetype) {
      await removeUploadedFile(file.path);
      return res.status(415).json({ success: false, message: 'Uploaded file contents do not match a supported image format' });
    }

    const subdir = req.uploadSubdir;
    const url = `/uploads/${subdir}/${file.filename}`;
    let result;
    try {
      [result] = await pool.query(
        'INSERT INTO media_files (file_name, file_path, file_size, mime_type, subdir) VALUES (?, ?, ?, ?, ?)',
        [file.originalname, url, file.size, detectedType.mime, subdir]
      );
    } catch (error) {
      await removeUploadedFile(file.path);
      throw error;
    }

    res.status(201).json({ success: true, data: { id: result.insertId, url } });
  } catch (err) {
    await removeUploadedFile(file.path);
    console.error('Media upload failed:', err.message);
    if (!res.headersSent) res.status(500).json({ success: false, message: 'Upload failed' });
  }
};

const remove = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, file_path FROM media_files WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Media not found' });
    }
    const [usageRows] = await pool.query(
      `SELECT
        EXISTS(SELECT 1 FROM news WHERE featured_image = ?) OR
        EXISTS(SELECT 1 FROM news WHERE social_image = ?) OR
        EXISTS(SELECT 1 FROM news WHERE LOCATE(?, content) > 0) OR
        EXISTS(SELECT 1 FROM authors WHERE avatar = ?) OR
        EXISTS(SELECT 1 FROM categories WHERE thumbnail = ?) OR
        EXISTS(SELECT 1 FROM admins WHERE avatar = ?) OR
        EXISTS(SELECT 1 FROM advertisements WHERE image_url = ?) OR
        EXISTS(SELECT 1 FROM website_settings WHERE setting_value = ?) AS is_used`,
      Array(8).fill(rows[0].file_path)
    );
    if (usageRows[0].is_used) {
      return res.status(409).json({ success: false, message: 'This image is in use and cannot be deleted' });
    }
    await deleteFile(rows[0].file_path);
    await pool.query('DELETE FROM media_files WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Media deleted' });
  } catch (err) {
    console.error('Media deletion failed:', err.message);
    res.status(500).json({ success: false, message: 'Media deletion failed' });
  }
};

module.exports = { getAll, upload, remove };
