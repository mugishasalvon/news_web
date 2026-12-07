const { pool } = require('../src/config/database');

const ensureColumn = async (tableName, columnName, definition) => {
  const [columns] = await pool.query(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [tableName, columnName]
  );
  if (!columns.length) {
    await pool.query(`ALTER TABLE \`${tableName}\` ADD COLUMN \`${columnName}\` ${definition}`);
  }
};

const ensureIndex = async (tableName, indexName, definition) => {
  const [indexes] = await pool.query(
    `SELECT INDEX_NAME FROM INFORMATION_SCHEMA.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND INDEX_NAME = ?`,
    [tableName, indexName]
  );
  if (!indexes.length) {
    await pool.query(`ALTER TABLE \`${tableName}\` ADD INDEX \`${indexName}\` ${definition}`);
  }
};

const migrate = async () => {
  const [statusColumns] = await pool.query(
    `SELECT COLUMN_TYPE FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'news' AND COLUMN_NAME = 'status'`
  );
  if (!statusColumns.length) {
    throw new Error('The news table is missing; run database/schema.sql first');
  }

  await ensureColumn('news', 'deleted_at', 'DATETIME NULL DEFAULT NULL');
  await ensureColumn('news', 'restore_status', "ENUM('draft','published','scheduled','archived') NULL DEFAULT NULL");
  await ensureColumn('news', 'social_image', 'VARCHAR(255) NULL');
  await ensureColumn('news', 'thumbnail_position_x', 'TINYINT UNSIGNED NOT NULL DEFAULT 50');
  await ensureColumn('news', 'thumbnail_position_y', 'TINYINT UNSIGNED NOT NULL DEFAULT 50');
  await ensureColumn('news', 'comments_enabled', 'TINYINT(1) NOT NULL DEFAULT 1');
  await ensureIndex('news', 'idx_news_deleted_at', '(deleted_at)');

  const statusType = statusColumns[0].COLUMN_TYPE;
  if (!statusType.includes("'archived'") || !statusType.includes("'deleted'")) {
    await pool.query(
      "ALTER TABLE news MODIFY COLUMN status ENUM('draft','published','scheduled','archived','deleted') NOT NULL DEFAULT 'draft'"
    );
  }

  const [commentStatuses] = await pool.query(
    `SELECT COLUMN_TYPE FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'comments' AND COLUMN_NAME = 'status'`
  );
  if (commentStatuses.length && !commentStatuses[0].COLUMN_TYPE.includes("'spam'")) {
    await pool.query(
      "ALTER TABLE comments MODIFY COLUMN status ENUM('pending','approved','rejected','spam') NOT NULL DEFAULT 'pending'"
    );
  }

  const [adPositions] = await pool.query(
    `SELECT COLUMN_TYPE FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'advertisements' AND COLUMN_NAME = 'position'`
  );
  if (adPositions.length && !adPositions[0].COLUMN_TYPE.includes("'homepage_top'")) {
    await pool.query(
      "ALTER TABLE advertisements MODIFY COLUMN position ENUM('homepage_top','homepage_sidebar','between_cards','article_sidebar','article_content','footer','sidebar','header','inline') NOT NULL DEFAULT 'sidebar'"
    );
  }

  const columns = {
    admins: { avatar: 'VARCHAR(255) NULL' },
    authors: {
      position: 'VARCHAR(100) NULL',
      facebook_url: 'VARCHAR(255) NULL',
      instagram_url: 'VARCHAR(255) NULL',
      x_url: 'VARCHAR(255) NULL',
      linkedin_url: 'VARCHAR(255) NULL',
      youtube_url: 'VARCHAR(255) NULL',
    },
    categories: {
      thumbnail: 'VARCHAR(255) NULL',
      seo_title: 'VARCHAR(255) NULL',
      seo_description: 'VARCHAR(255) NULL',
    },
    breaking_news: {
      priority: 'TINYINT UNSIGNED NOT NULL DEFAULT 0',
      starts_at: 'DATETIME NULL DEFAULT NULL',
      expires_at: 'DATETIME NULL DEFAULT NULL',
    },
    media_files: {
      width: 'INT UNSIGNED NULL',
      height: 'INT UNSIGNED NULL',
    },
  };
  for (const [tableName, tableColumns] of Object.entries(columns)) {
    for (const [columnName, definition] of Object.entries(tableColumns)) {
      await ensureColumn(tableName, columnName, definition);
    }
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS homepage_sections (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      section_key VARCHAR(50) NOT NULL UNIQUE,
      title VARCHAR(100) NOT NULL,
      is_enabled TINYINT(1) NOT NULL DEFAULT 1,
      sort_order INT UNSIGNED NOT NULL DEFAULT 0,
      article_limit TINYINT UNSIGNED NOT NULL DEFAULT 6,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      INDEX idx_homepage_sections_order (sort_order)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS homepage_section_articles (
      section_id INT UNSIGNED NOT NULL,
      news_id INT UNSIGNED NOT NULL,
      sort_order INT UNSIGNED NOT NULL DEFAULT 0,
      PRIMARY KEY (section_id, news_id),
      INDEX idx_homepage_section_articles_order (section_id, sort_order),
      CONSTRAINT fk_homepage_section_articles_section FOREIGN KEY (section_id) REFERENCES homepage_sections (id) ON DELETE CASCADE ON UPDATE CASCADE,
      CONSTRAINT fk_homepage_section_articles_news FOREIGN KEY (news_id) REFERENCES news (id) ON DELETE CASCADE ON UPDATE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  await pool.query(
    `INSERT IGNORE INTO homepage_sections (section_key, title, is_enabled, sort_order, article_limit)
     VALUES
       ('featured', 'Featured', 1, 1, 1),
       ('latest', 'Latest Articles', 1, 2, 6),
       ('trending', 'Trending', 1, 3, 6),
       ('recommended', 'Recommended', 1, 4, 6)`
  );
  await pool.query(
    `INSERT IGNORE INTO categories (name, slug, description, sort_order, is_active)
     VALUES
       ('Rwanda', 'rwanda', 'News from Rwanda', 13, 1),
       ('Africa', 'africa', 'News from across Africa', 14, 1),
       ('World', 'world', 'International news', 15, 1),
       ('Lifestyle', 'lifestyle', 'Lifestyle, culture, and wellbeing', 16, 1)`
  );

  console.log('CMS migration complete');
};

migrate()
  .catch((error) => {
    console.error('CMS migration failed:', error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
