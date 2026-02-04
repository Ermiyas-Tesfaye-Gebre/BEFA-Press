-- BEFA Press Test Data
-- Used for testing and development

-- Insert Roles
INSERT INTO roles (name, description) VALUES
('ROLE_GUEST', 'Anonymous visitor'),
('ROLE_INTELLECTUAL', 'Verified intellectual/opinion writer'),
('ROLE_EDITOR', 'Content editor'),
('ROLE_ADMIN', 'Administrator'),
('ROLE_SUPER_ADMIN', 'Super Administrator')
ON DUPLICATE KEY UPDATE description = VALUES(description);

-- Insert Categories
INSERT INTO categories (name, name_amharic, slug, description, icon, display_order, status) VALUES
('Breaking News', 'አሁን የደረሰን ዜና', 'breaking-news', 'Latest breaking news', 'alert-circle', 1, 'ACTIVE'),
('Politics', 'ፖለቲካ', 'politics', 'Political news and analysis', 'landmark', 2, 'ACTIVE'),
('Economy', 'ኢኮኖሚ', 'economy', 'Economic news and business', 'trending-up', 3, 'ACTIVE'),
('Social Affairs', 'ማህበራዊ ጉዳዮች', 'social-affairs', 'Social issues and community news', 'users', 4, 'ACTIVE'),
('International', 'ዓለምዐቀፍ', 'international', 'International news', 'globe', 5, 'ACTIVE'),
('Sports', 'ስፖርት', 'sports', 'Sports news and updates', 'trophy', 6, 'ACTIVE'),
('Technology', 'ቴክኖሎጂ', 'technology', 'Technology and innovation', 'cpu', 7, 'ACTIVE'),
('Health', 'ጤና', 'health', 'Health and wellness', 'heart', 8, 'ACTIVE'),
('Entertainment', 'መዝናኛ', 'entertainment', 'Entertainment and culture', 'music', 9, 'ACTIVE'),
('Opinion', 'አስተያየት', 'opinion', 'Opinion and editorial', 'message-square', 10, 'ACTIVE')
ON DUPLICATE KEY UPDATE name_amharic = VALUES(name_amharic), description = VALUES(description);

-- Insert Test Admin User (password: Admin@123)
INSERT INTO users (full_name, email, password_hash, bio, role_id, status, is_verified, is_email_verified) VALUES
('Admin User', 'admin@befapress.com', 
 '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
 'System Administrator', 
 (SELECT role_id FROM roles WHERE name = 'ROLE_SUPER_ADMIN'),
 'ACTIVE', true, true)
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name);

-- Insert Test Intellectual User (password: Writer@123)
INSERT INTO users (full_name, email, password_hash, bio, affiliation, expertise_field, role_id, status, is_verified, is_email_verified) VALUES
('Dr. Abebe Bekele', 'intellectual@befapress.com',
 '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
 'Political science researcher and analyst with over 15 years of experience in Ethiopian politics.',
 'Addis Ababa University',
 'Political Science',
 (SELECT role_id FROM roles WHERE name = 'ROLE_INTELLECTUAL'),
 'ACTIVE', true, true)
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name);

-- Insert Sample News Articles
INSERT INTO news (title, title_amharic, slug, excerpt, content, category_id, author_id, status, is_featured, is_breaking, view_count, published_at, created_at, updated_at) VALUES
('Ethiopia Announces Major Economic Reforms',
 'ኢትዮጵያ ዋና ዋና የኢኮኖሚ ማሻሻያዎችን አስታወቀች',
 'ethiopia-announces-major-economic-reforms',
 'The government unveils comprehensive economic policy changes aimed at attracting foreign investment and strengthening the private sector.',
 '<p>In a landmark announcement, the Ethiopian government has unveiled a comprehensive package of economic reforms designed to transform the nation''s economy and position it as a leading destination for foreign investment in Africa.</p><p>The reforms include liberalization of key sectors, simplification of business registration processes, and new incentives for foreign investors.</p>',
 (SELECT category_id FROM categories WHERE slug = 'economy'),
 (SELECT user_id FROM users WHERE email = 'admin@befapress.com'),
 'PUBLISHED', true, true, 1250,
 NOW(), NOW(), NOW()),
 
('Peace Talks Show Promising Progress',
 'የሰላም ድርድሮች ተስፋ ሰጪ እድገት አሳይተዋል',
 'peace-talks-show-promising-progress',
 'Regional leaders convene for crucial discussions on lasting peace and stability.',
 '<p>In a significant development, regional leaders have gathered for comprehensive peace talks aimed at addressing long-standing conflicts and establishing frameworks for lasting stability.</p><p>The discussions, which have been ongoing for several days, have reportedly made substantial progress on key issues.</p>',
 (SELECT category_id FROM categories WHERE slug = 'politics'),
 (SELECT user_id FROM users WHERE email = 'admin@befapress.com'),
 'PUBLISHED', true, false, 890,
 NOW(), NOW(), NOW()),

('New Infrastructure Investment Plan Revealed',
 'አዲስ የመሰረተ ልማት ኢንቨስትመንት ዕቅድ ተገለጸ',
 'new-infrastructure-investment-plan-revealed',
 'Government announces major infrastructure development projects worth billions.',
 '<p>The Ministry of Transport has announced an ambitious infrastructure development program that will see significant investments in roads, railways, and airports across the country.</p><p>The multi-billion dollar initiative is expected to create thousands of jobs and boost economic connectivity.</p>',
 (SELECT category_id FROM categories WHERE slug = 'economy'),
 (SELECT user_id FROM users WHERE email = 'admin@befapress.com'),
 'PUBLISHED', false, false, 450,
 NOW(), NOW(), NOW())
ON DUPLICATE KEY UPDATE title = VALUES(title);

-- Insert Sample Opinions
INSERT INTO opinions (title, slug, excerpt, content, author_id, status, is_featured, view_count, published_at, created_at, updated_at) VALUES
('The Future of Ethiopian Democracy',
 'the-future-of-ethiopian-democracy',
 'An analysis of Ethiopia''s democratic journey and what lies ahead.',
 '<p>As Ethiopia navigates its complex political landscape, questions about the future of democratic governance remain central to national discourse.</p><p>This analysis examines the key challenges and opportunities facing Ethiopian democracy in the coming years.</p>',
 (SELECT user_id FROM users WHERE email = 'intellectual@befapress.com'),
 'PUBLISHED', true, 320,
 NOW(), NOW(), NOW()),
 
('Economic Liberalization: Opportunities and Challenges',
 'economic-liberalization-opportunities-challenges',
 'Examining the impact of economic reforms on Ethiopian businesses and citizens.',
 '<p>The recent wave of economic liberalization presents both opportunities and challenges for Ethiopian businesses and citizens alike.</p><p>This article explores the potential benefits while highlighting areas of concern that policymakers should address.</p>',
 (SELECT user_id FROM users WHERE email = 'intellectual@befapress.com'),
 'PUBLISHED', false, 180,
 NOW(), NOW(), NOW())
ON DUPLICATE KEY UPDATE title = VALUES(title);

-- Insert Sample Comments
INSERT INTO comments (news_id, user_id, content, status, created_at, updated_at) VALUES
((SELECT news_id FROM news WHERE slug = 'ethiopia-announces-major-economic-reforms'),
 (SELECT user_id FROM users WHERE email = 'intellectual@befapress.com'),
 'This is a significant step forward for our economy. The reforms address many long-standing issues that have hindered investment.',
 'APPROVED', NOW(), NOW());
