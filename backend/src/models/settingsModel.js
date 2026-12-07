const { pool } = require('../config/database');

const getAll = async () => {
  const [rows] = await pool.query('SELECT setting_key, setting_value FROM website_settings');
  const settings = {};
  for (const row of rows) {
    settings[row.setting_key] = row.setting_value;
  }
  return settings;
};

const update = async (key, value) => {
  await pool.query(
    'INSERT INTO website_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)',
    [key, value]
  );
  return { [key]: value };
};

module.exports = { getAll, update };
