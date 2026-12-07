const { pool } = require('../src/config/database');

async function main() {
  try {
    await pool.query('SHOW TABLES');
    console.log('DB connected');

    // Add password_hash to authors if missing
    const [cols] = await pool.query(
      "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'authors' AND COLUMN_NAME = 'password_hash'"
    );
    if (!cols.length) {
      await pool.query("ALTER TABLE authors ADD COLUMN password_hash VARCHAR(255) AFTER email");
      console.log('Added authors.password_hash');
    } else {
      console.log('authors.password_hash already exists');
    }

    // Add author_id to activity_logs if missing
    const [cols2] = await pool.query(
      "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'activity_logs' AND COLUMN_NAME = 'author_id'"
    );
    if (!cols2.length) {
      await pool.query(
        "ALTER TABLE activity_logs ADD COLUMN author_id INT UNSIGNED NULL AFTER admin_id, ADD INDEX idx_activity_author (author_id), ADD CONSTRAINT fk_activity_author FOREIGN KEY (author_id) REFERENCES authors (id) ON DELETE SET NULL ON UPDATE CASCADE"
      );
      console.log('Added activity_logs.author_id');
    } else {
      console.log('activity_logs.author_id already exists');
    }
    // Add role to authors if missing
    const [cols3] = await pool.query(
      "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'authors' AND COLUMN_NAME = 'role'"
    );
    if (!cols3.length) {
      await pool.query(
        "ALTER TABLE authors ADD COLUMN role ENUM('news','stories_episodes','full') NOT NULL DEFAULT 'news' AFTER is_active, ADD INDEX idx_role (role)"
      );
      console.log('Added authors.role');
    } else {
      console.log('authors.role already exists');
    }
    // Add author_id to stories if missing
    const [cols4] = await pool.query(
      "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'stories' AND COLUMN_NAME = 'author_id'"
    );
    if (!cols4.length) {
      await pool.query(
        "ALTER TABLE stories ADD COLUMN author_id INT UNSIGNED NULL AFTER id, ADD INDEX idx_stories_author (author_id), ADD CONSTRAINT fk_stories_author FOREIGN KEY (author_id) REFERENCES authors (id) ON DELETE SET NULL ON UPDATE CASCADE"
      );
      console.log('Added stories.author_id');
    } else {
      console.log('stories.author_id already exists');
    }

    // Add author_id to episodes if missing
    const [cols5] = await pool.query(
      "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'episodes' AND COLUMN_NAME = 'author_id'"
    );
    if (!cols5.length) {
      await pool.query(
        "ALTER TABLE episodes ADD COLUMN author_id INT UNSIGNED NULL AFTER id, ADD INDEX idx_episodes_author (author_id), ADD CONSTRAINT fk_episodes_author FOREIGN KEY (author_id) REFERENCES authors (id) ON DELETE SET NULL ON UPDATE CASCADE"
      );
      console.log('Added episodes.author_id');
    } else {
      console.log('episodes.author_id already exists');
    }

    console.log('Migration complete');
  } catch (e) {
    console.error('Migration failed:', e.message);
  } finally {
    pool.end();
  }
}
main();
