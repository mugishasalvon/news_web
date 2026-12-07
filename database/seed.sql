USE news_platform;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

TRUNCATE TABLE activity_logs;
TRUNCATE TABLE news_views;
TRUNCATE TABLE breaking_news;
TRUNCATE TABLE advertisements;
TRUNCATE TABLE comments;
TRUNCATE TABLE news_tags;
TRUNCATE TABLE tags;
TRUNCATE TABLE news;
TRUNCATE TABLE authors;
TRUNCATE TABLE categories;
TRUNCATE TABLE website_settings;
TRUNCATE TABLE media_files;
TRUNCATE TABLE admins;

SET FOREIGN_KEY_CHECKS = 1;

-- Admins (seed password will be overwritten by createAdmin script; placeholder bcrypt hash)
INSERT INTO admins (name, email, password_hash) VALUES
  ('Admin', 'admin@example.com', '$2a$10$K7LxJmPqR9vT2yW5uA8eOeJfGhIjKlMnOpQrStUvWxYz1234567890');

-- Categories
INSERT INTO categories (name, slug, description, sort_order, is_active) VALUES
  ('Rwanda News', 'rwanda-news', 'News from Rwanda', 1, 1),
  ('World News', 'world-news', 'International news', 2, 1),
  ('Politics', 'politics', 'National and international political news', 3, 1),
  ('Business', 'business', 'Markets, economy, and finance', 4, 1),
  ('Technology', 'technology', 'Tech, gadgets, and innovation', 5, 1),
  ('Education', 'education', 'Learning and schools', 6, 1),
  ('Sports', 'sports', 'Scores, teams, and athletes', 7, 1),
  ('Health', 'health', 'Wellness, medicine, and fitness', 8, 1),
  ('Entertainment', 'entertainment', 'Movies, music, and celebrities', 9, 1),
  ('Lifestyle', 'lifestyle', 'Lifestyle, culture, and wellbeing', 10, 1);

-- Authors (seed password will be overwritten by createAuthor script; placeholder bcrypt hash)
INSERT INTO authors (name, email, password_hash, bio, avatar, is_active, role) VALUES
  ('Jane Doe', 'jane.doe@example.com', '$2a$10$K7LxJmPqR9vT2yW5uA8eOeJfGhIjKlMnOpQrStUvWxYz1234567890', 'Senior writer covering technology and business.', '/uploads/authors/jane.jpg', 1, 'news'),
  ('John Smith', 'john.smith@example.com', '$2a$10$K7LxJmPqR9vT2yW5uA8eOeJfGhIjKlMnOpQrStUvWxYz1234567890', 'Political correspondent with a decade of experience.', '/uploads/authors/john.jpg', 1, 'stories_episodes'),
  ('Maria Garcia', 'maria.garcia@example.com', '$2a$10$K7LxJmPqR9vT2yW5uA8eOeJfGhIjKlMnOpQrStUvWxYz1234567890', 'Health and science journalist.', '/uploads/authors/maria.jpg', 1, 'full');

-- Tags
INSERT INTO tags (name, slug) VALUES
  ('breaking', 'breaking'),
  ('politics', 'politics'),
  ('technology', 'technology'),
  ('ai', 'ai'),
  ('business', 'business'),
  ('health', 'health'),
  ('science', 'science'),
  ('sports', 'sports'),
  ('entertainment', 'entertainment'),
  ('travel', 'travel');

-- News articles
INSERT INTO news (title, subtitle, slug, content, featured_image, category_id, author_id, status, is_featured, is_breaking, read_count, published_at, scheduled_at, seo_title, seo_description) VALUES
  ('The Future of Artificial Intelligence in 2026', 'How AI is reshaping industries across the globe', 'future-of-ai-2026', '<p>Artificial intelligence continues to transform every sector of the economy. From healthcare to finance, AI-powered tools are driving efficiency and unlocking new possibilities.</p><p>In this article, we explore the key trends shaping AI in 2026, including generative AI, multimodal models, and responsible AI frameworks.</p>', '/uploads/news/ai-hero.jpg', 2, 1, 'published', 1, 0, 12450, '2026-11-15 08:00:00', NULL, 'The Future of Artificial Intelligence in 2026', 'Explore how AI is reshaping industries in 2026 with key trends and insights.'),
  ('Global Markets React to New Trade Policy', 'Investors watch as economies adjust to shifting tariffs', 'global-markets-trade-policy', '<p>World markets saw significant movement this week following the announcement of a new international trade policy. Analysts weigh in on the short-term and long-term implications.</p><p>Experts suggest the policy could stabilize supply chains while introducing new compliance requirements for multinational corporations.</p>', '/uploads/news/markets-hero.jpg', 3, 2, 'published', 1, 0, 8930, '2026-11-14 10:30:00', NULL, 'Global Markets React to New Trade Policy', 'Investors watch as economies adjust to shifting international tariffs.'),
  ('Breakthrough in Renewable Energy Storage', 'New battery technology could accelerate the green transition', 'renewable-energy-storage-breakthrough', '<p>Researchers have unveiled a new solid-state battery design that promises longer life and faster charging for renewable energy systems.</p><p>The breakthrough could solve one of the biggest barriers to widespread adoption of solar and wind power.</p>', '/uploads/news/energy-hero.jpg', 5, 3, 'published', 0, 0, 5670, '2026-11-13 14:00:00', NULL, 'Breakthrough in Renewable Energy Storage', 'New battery technology could accelerate the transition to green energy.'),
  ('Urban Planning for Climate Resilience', 'Cities adapt to rising temperatures and extreme weather', 'urban-planning-climate-resilience', '<p>As climate change accelerates, cities around the world are reimagining their infrastructure to withstand extreme weather events.</p><p>From green roofs to permeable pavements, urban planners are deploying innovative solutions to protect residents.</p>', '/uploads/news/climate-hero.jpg', 10, 1, 'published', 0, 0, 4320, '2026-11-12 09:15:00', NULL, 'Urban Planning for Climate Resilience', 'How cities are adapting infrastructure for climate resilience.'),
  ('Draft Article Example', 'This is a draft post not yet published', 'draft-article-example', '<p>This article is still in draft status and should not appear publicly.</p>', NULL, 2, 2, 'draft', 0, 0, 0, NULL, NULL, NULL, NULL),
  ('Scheduled Future Article', 'Coming soon to the platform', 'scheduled-future-article', '<p>This article is scheduled for future publication.</p>', NULL, 4, 3, 'scheduled', 0, 0, 0, NULL, DATE_ADD(NOW(), INTERVAL 7 DAY), NULL, NULL);

-- news_tags
INSERT INTO news_tags (news_id, tag_id) VALUES
  (1, 3), (1, 4),
  (2, 5), (2, 2),
  (3, 5), (3, 7),
  (4, 10), (4, 2);

-- Comments
INSERT INTO comments (news_id, guest_name, guest_email, content, status) VALUES
  (1, 'Alex Reader', 'alex@example.com', 'Great insights on AI trends!', 'approved'),
  (1, 'Sam User', 'sam@example.com', 'Looking forward to more articles like this.', 'approved'),
  (2, 'Jordan Smith', 'jordan@example.com', 'Interesting take on trade policy.', 'pending'),
  (3, 'Taylor Lee', 'taylor@example.com', 'Exciting breakthrough for renewable energy.', 'approved');

-- Advertisements
INSERT INTO advertisements (title, image_url, link_url, position, is_active, impressions, clicks, starts_at, ends_at) VALUES
  ('Summer Tech Sale', '/uploads/ads/tech-sale.jpg', 'https://example.com/sale', 'sidebar', 1, 1250, 45, DATE_SUB(NOW(), INTERVAL 30 DAY), DATE_ADD(NOW(), INTERVAL 60 DAY)),
  ('Travel Deals', '/uploads/ads/travel-deals.jpg', 'https://example.com/travel', 'inline', 1, 890, 23, DATE_SUB(NOW(), INTERVAL 15 DAY), DATE_ADD(NOW(), INTERVAL 45 DAY));

-- news_views
INSERT INTO news_views (news_id, viewer_ip, viewed_at) VALUES
  (1, '192.168.1.10', DATE_SUB(NOW(), INTERVAL 2 DAY)),
  (1, '192.168.1.11', DATE_SUB(NOW(), INTERVAL 1 DAY)),
  (2, '10.0.0.5', DATE_SUB(NOW(), INTERVAL 3 DAY)),
  (3, '172.16.0.1', DATE_SUB(NOW(), INTERVAL 1 HOUR));

-- Breaking news
INSERT INTO breaking_news (news_id, title, is_active, sort_order) VALUES
  (2, 'BREAKING: Global markets react to new trade policy', 1, 1);

-- Website settings
INSERT INTO website_settings (setting_key, setting_value) VALUES
  ('site_name', 'INTEGO NEWS'),
  ('site_tagline', 'Professional Written News'),
  ('logo_url', '/intego-news-logo.png'),
  ('favicon_url', '/intego-news-logo.png'),
  ('contact_email', 'contact@example.com'),
  ('contact_phone', '+1-555-0100'),
  ('address', '123 News Avenue, Media City'),
  ('facebook_url', 'https://facebook.com/newsplatform'),
  ('twitter_url', 'https://twitter.com/newsplatform'),
  ('instagram_url', 'https://instagram.com/newsplatform'),
  ('seo_title', 'INTEGO NEWS - Professional Written News'),
  ('seo_description', 'INTEGO NEWS is your trusted source for professional written news across politics, technology, business, health, science, sports, and more.'),
  ('footer_text', '© 2026 INTEGO NEWS. All rights reserved.'),
  ('theme', 'light'),
  ('comments_enabled', '1'),
  ('breaking_enabled', '1');

INSERT INTO homepage_sections (section_key, title, is_enabled, sort_order, article_limit) VALUES
  ('featured', 'Featured', 1, 1, 1),
  ('latest', 'Latest Articles', 1, 2, 6),
  ('trending', 'Trending', 1, 3, 6),
  ('recommended', 'Recommended', 1, 4, 6);

SELECT 'admins' AS tbl, COUNT(*) AS cnt FROM admins
UNION ALL SELECT 'categories', COUNT(*) FROM categories
UNION ALL SELECT 'authors', COUNT(*) FROM authors
UNION ALL SELECT 'tags', COUNT(*) FROM tags
UNION ALL SELECT 'news', COUNT(*) FROM news
UNION ALL SELECT 'comments', COUNT(*) FROM comments
UNION ALL SELECT 'advertisements', COUNT(*) FROM advertisements
UNION ALL SELECT 'breaking_news', COUNT(*) FROM breaking_news
UNION ALL SELECT 'website_settings', COUNT(*) FROM website_settings
UNION ALL SELECT 'homepage_sections', COUNT(*) FROM homepage_sections
UNION ALL SELECT 'media_files', COUNT(*) FROM media_files;
