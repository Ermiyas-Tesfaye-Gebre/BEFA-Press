-- =====================================================
-- BEFA PRESS - DATABASE SCHEMA
-- Breaking Ethiopian Facts & Articles
-- MySQL 8.x Compatible
-- =====================================================

-- Create Database
CREATE DATABASE IF NOT EXISTS befa_press
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE befa_press;

-- =====================================================
-- CORE TABLES
-- =====================================================

-- Roles Table
CREATE TABLE roles (
    role_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Insert Default Roles
INSERT INTO roles (name, description) VALUES
    ('ROLE_GUEST', 'Public reader with limited access'),
    ('ROLE_INTELLECTUAL', 'Verified opinion writer'),
    ('ROLE_EDITOR', 'Content moderator and editor'),
    ('ROLE_ADMIN', 'Full administrative access'),
    ('ROLE_SUPER_ADMIN', 'System-level administrative access');

-- Users Table
CREATE TABLE users (
    user_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    bio TEXT,
    profile_pic VARCHAR(500),
    affiliation VARCHAR(255),
    expertise_field VARCHAR(255),
    is_verified BOOLEAN DEFAULT FALSE,
    is_email_verified BOOLEAN DEFAULT FALSE,
    status ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED', 'PENDING') DEFAULT 'PENDING',
    role_id BIGINT NOT NULL,
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (role_id) REFERENCES roles(role_id),
    INDEX idx_users_email (email),
    INDEX idx_users_status (status),
    INDEX idx_users_role (role_id)
) ENGINE=InnoDB;

-- OTP Verification Table
CREATE TABLE otp_verification (
    otp_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    otp_code VARCHAR(10) NOT NULL,
    purpose ENUM('REGISTRATION', 'LOGIN', 'PASSWORD_RESET') NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    is_used BOOLEAN DEFAULT FALSE,
    attempts INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_otp_user (user_id),
    INDEX idx_otp_expires (expires_at)
) ENGINE=InnoDB;

-- =====================================================
-- NEWS & CONTENT TABLES
-- =====================================================

-- Categories Table
CREATE TABLE categories (
    category_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    name_amharic VARCHAR(100),
    slug VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(100),
    status ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE',
    display_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category_slug (slug),
    INDEX idx_category_status (status)
) ENGINE=InnoDB;

-- Insert Default Categories (Ethiopian News Standards)
INSERT INTO categories (name, name_amharic, slug, display_order) VALUES
    ('Breaking News', 'ሰበር ዜና', 'breaking-news', 1),
    ('Politics', 'ፖለቲካ', 'politics', 2),
    ('Economy', 'ኢኮኖሚ', 'economy', 3),
    ('Social Affairs', 'ማህበራዊ ጉዳዮች', 'social-affairs', 4),
    ('Law & Justice', 'ህግና ፍትህ', 'law-justice', 5),
    ('International', 'ዓለም አቀፍ', 'international', 6),
    ('Editorial', 'ርእሰ አንቀጽ', 'editorial', 7),
    ('Opinion', 'አስተያየት', 'opinion', 8);

-- News Table
CREATE TABLE news (
    news_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(500) NOT NULL,
    title_amharic VARCHAR(500),
    slug VARCHAR(600) NOT NULL UNIQUE,
    excerpt TEXT,
    content LONGTEXT NOT NULL,
    cover_image VARCHAR(500),
    author_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    status ENUM('DRAFT', 'PENDING', 'PUBLISHED', 'REJECTED', 'ARCHIVED') DEFAULT 'DRAFT',
    view_count INT DEFAULT 0,
    is_featured BOOLEAN DEFAULT FALSE,
    is_breaking BOOLEAN DEFAULT FALSE,
    is_trending BOOLEAN DEFAULT FALSE,
    meta_title VARCHAR(255),
    meta_description VARCHAR(300),
    meta_keywords VARCHAR(500),
    scheduled_at TIMESTAMP NULL,
    published_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (author_id) REFERENCES users(user_id),
    FOREIGN KEY (category_id) REFERENCES categories(category_id),
    INDEX idx_news_slug (slug),
    INDEX idx_news_status (status),
    INDEX idx_news_category (category_id),
    INDEX idx_news_author (author_id),
    INDEX idx_news_published (published_at),
    INDEX idx_news_featured (is_featured),
    INDEX idx_news_breaking (is_breaking),
    FULLTEXT INDEX ft_news_search (title, content)
) ENGINE=InnoDB;

-- Opinions Table
CREATE TABLE opinions (
    opinion_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(500) NOT NULL,
    slug VARCHAR(600) NOT NULL UNIQUE,
    excerpt TEXT,
    content LONGTEXT NOT NULL,
    cover_image VARCHAR(500),
    author_id BIGINT NOT NULL,
    status ENUM('DRAFT', 'PENDING', 'PUBLISHED', 'REJECTED', 'ARCHIVED') DEFAULT 'DRAFT',
    view_count INT DEFAULT 0,
    is_featured BOOLEAN DEFAULT FALSE,
    meta_title VARCHAR(255),
    meta_description VARCHAR(300),
    scheduled_at TIMESTAMP NULL,
    published_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (author_id) REFERENCES users(user_id),
    INDEX idx_opinion_slug (slug),
    INDEX idx_opinion_status (status),
    INDEX idx_opinion_author (author_id),
    INDEX idx_opinion_published (published_at),
    FULLTEXT INDEX ft_opinion_search (title, content)
) ENGINE=InnoDB;

-- =====================================================
-- COMMENTS & DISCUSSIONS TABLES
-- =====================================================

-- Comments Table (for News)
CREATE TABLE comments (
    comment_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    news_id BIGINT NOT NULL,
    user_id BIGINT NULL, -- NULL for guest comments
    parent_id BIGINT NULL, -- For nested replies
    guest_name VARCHAR(100),
    guest_email VARCHAR(255),
    content TEXT NOT NULL,
    status ENUM('PENDING', 'APPROVED', 'REJECTED', 'FLAGGED', 'DELETED') DEFAULT 'PENDING',
    is_reported BOOLEAN DEFAULT FALSE,
    report_count INT DEFAULT 0,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (news_id) REFERENCES news(news_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL,
    FOREIGN KEY (parent_id) REFERENCES comments(comment_id) ON DELETE CASCADE,
    INDEX idx_comment_news (news_id),
    INDEX idx_comment_status (status),
    INDEX idx_comment_parent (parent_id)
) ENGINE=InnoDB;

-- Opinion Comments Table
CREATE TABLE opinion_comments (
    comment_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    opinion_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL, -- Required for opinion discussions
    parent_id BIGINT NULL,
    content TEXT NOT NULL,
    status ENUM('PENDING', 'APPROVED', 'REJECTED', 'FLAGGED', 'DELETED') DEFAULT 'APPROVED',
    is_reported BOOLEAN DEFAULT FALSE,
    report_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (opinion_id) REFERENCES opinions(opinion_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (parent_id) REFERENCES opinion_comments(comment_id) ON DELETE CASCADE,
    INDEX idx_op_comment_opinion (opinion_id),
    INDEX idx_op_comment_status (status)
) ENGINE=InnoDB;

-- Comment Reports Table
CREATE TABLE comment_reports (
    report_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    comment_id BIGINT NOT NULL,
    comment_type ENUM('NEWS', 'OPINION') NOT NULL,
    reporter_id BIGINT NULL,
    reason ENUM('SPAM', 'ABUSE', 'HATE_SPEECH', 'MISINFORMATION', 'OTHER') NOT NULL,
    description TEXT,
    status ENUM('PENDING', 'REVIEWED', 'DISMISSED') DEFAULT 'PENDING',
    reviewed_by BIGINT NULL,
    reviewed_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (reporter_id) REFERENCES users(user_id) ON DELETE SET NULL,
    FOREIGN KEY (reviewed_by) REFERENCES users(user_id) ON DELETE SET NULL,
    INDEX idx_report_status (status)
) ENGINE=InnoDB;

-- =====================================================
-- PROFANITY & MODERATION TABLES
-- =====================================================

-- Profanity Words Table
CREATE TABLE profanity_words (
    word_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    word VARCHAR(100) NOT NULL,
    language ENUM('EN', 'AM', 'OR', 'TI') DEFAULT 'EN', -- English, Amharic, Oromo, Tigrinya
    severity ENUM('LOW', 'MEDIUM', 'HIGH') DEFAULT 'MEDIUM',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE INDEX idx_profanity_word_lang (word, language)
) ENGINE=InnoDB;

-- =====================================================
-- ADVERTISEMENT TABLES
-- =====================================================

-- Advertisements Table
CREATE TABLE advertisements (
    ad_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    ad_type ENUM('BANNER', 'SIDEBAR', 'IN_CONTENT', 'VIDEO', 'SPONSORED') NOT NULL,
    position ENUM('HEADER', 'SIDEBAR_TOP', 'SIDEBAR_BOTTOM', 'FOOTER', 'IN_ARTICLE', 'POPUP') NOT NULL,
    image_url VARCHAR(500),
    video_url VARCHAR(500),
    target_url VARCHAR(500) NOT NULL,
    advertiser_name VARCHAR(255),
    advertiser_email VARCHAR(255),
    is_adsense BOOLEAN DEFAULT FALSE,
    adsense_code TEXT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    impressions INT DEFAULT 0,
    clicks INT DEFAULT 0,
    daily_budget DECIMAL(10,2),
    total_budget DECIMAL(10,2),
    status ENUM('DRAFT', 'ACTIVE', 'PAUSED', 'COMPLETED', 'EXPIRED') DEFAULT 'DRAFT',
    created_by BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(user_id),
    INDEX idx_ad_status (status),
    INDEX idx_ad_dates (start_date, end_date),
    INDEX idx_ad_position (position)
) ENGINE=InnoDB;

-- Ad Impressions Log
CREATE TABLE ad_impressions (
    impression_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    ad_id BIGINT NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    page_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ad_id) REFERENCES advertisements(ad_id) ON DELETE CASCADE,
    INDEX idx_impression_ad (ad_id),
    INDEX idx_impression_date (created_at)
) ENGINE=InnoDB;

-- Ad Clicks Log
CREATE TABLE ad_clicks (
    click_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    ad_id BIGINT NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    referrer_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ad_id) REFERENCES advertisements(ad_id) ON DELETE CASCADE,
    INDEX idx_click_ad (ad_id),
    INDEX idx_click_date (created_at)
) ENGINE=InnoDB;

-- =====================================================
-- ANALYTICS TABLES
-- =====================================================

-- News Views Table
CREATE TABLE news_views (
    view_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    news_id BIGINT NOT NULL,
    user_id BIGINT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    referrer VARCHAR(500),
    session_id VARCHAR(100),
    viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (news_id) REFERENCES news(news_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL,
    INDEX idx_view_news (news_id),
    INDEX idx_view_date (viewed_at)
) ENGINE=InnoDB;

-- Content Shares Table
CREATE TABLE shares (
    share_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    entity_type ENUM('NEWS', 'OPINION') NOT NULL,
    entity_id BIGINT NOT NULL,
    platform ENUM('FACEBOOK', 'TWITTER', 'TELEGRAM', 'WHATSAPP', 'LINKEDIN', 'EMAIL', 'COPY_LINK') NOT NULL,
    ip_address VARCHAR(45),
    shared_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_share_entity (entity_type, entity_id),
    INDEX idx_share_platform (platform),
    INDEX idx_share_date (shared_at)
) ENGINE=InnoDB;

-- =====================================================
-- NEWSLETTER TABLES
-- =====================================================

-- Newsletter Subscribers
CREATE TABLE newsletter_subscribers (
    subscriber_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(150),
    is_active BOOLEAN DEFAULT TRUE,
    verification_token VARCHAR(100),
    verified_at TIMESTAMP NULL,
    unsubscribed_at TIMESTAMP NULL,
    subscribed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_newsletter_email (email),
    INDEX idx_newsletter_active (is_active)
) ENGINE=InnoDB;

-- =====================================================
-- SYSTEM TABLES
-- =====================================================

-- Audit Logs Table
CREATE TABLE audit_logs (
    log_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id BIGINT,
    old_value JSON,
    new_value JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL,
    INDEX idx_audit_user (user_id),
    INDEX idx_audit_entity (entity_type, entity_id),
    INDEX idx_audit_action (action),
    INDEX idx_audit_date (created_at)
) ENGINE=InnoDB;

-- Site Settings Table
CREATE TABLE site_settings (
    setting_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value TEXT,
    setting_type ENUM('STRING', 'NUMBER', 'BOOLEAN', 'JSON', 'HTML') DEFAULT 'STRING',
    description VARCHAR(500),
    is_public BOOLEAN DEFAULT FALSE,
    updated_by BIGINT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (updated_by) REFERENCES users(user_id),
    INDEX idx_setting_key (setting_key)
) ENGINE=InnoDB;

-- Insert Default Site Settings
INSERT INTO site_settings (setting_key, setting_value, setting_type, description, is_public) VALUES
    ('site_name', 'BEFA Press', 'STRING', 'Website name', TRUE),
    ('site_tagline', 'Breaking Ethiopian Facts & Articles', 'STRING', 'Website tagline', TRUE),
    ('site_logo', '/assets/logo.png', 'STRING', 'Logo URL', TRUE),
    ('site_favicon', '/assets/favicon.ico', 'STRING', 'Favicon URL', TRUE),
    ('footer_text', '© 2025 BEFA Press. All rights reserved.', 'STRING', 'Footer copyright text', TRUE),
    ('contact_email', 'contact@befapress.com', 'STRING', 'Contact email', TRUE),
    ('social_facebook', 'https://facebook.com/befapress', 'STRING', 'Facebook page URL', TRUE),
    ('social_twitter', 'https://twitter.com/befapress', 'STRING', 'Twitter/X page URL', TRUE),
    ('social_telegram', 'https://t.me/befapress', 'STRING', 'Telegram channel URL', TRUE),
    ('smtp_host', '', 'STRING', 'SMTP server host', FALSE),
    ('smtp_port', '587', 'NUMBER', 'SMTP server port', FALSE),
    ('smtp_username', '', 'STRING', 'SMTP username', FALSE),
    ('smtp_password', '', 'STRING', 'SMTP password (encrypted)', FALSE),
    ('otp_expiry_minutes', '5', 'NUMBER', 'OTP expiry time in minutes', FALSE),
    ('comments_require_approval', 'true', 'BOOLEAN', 'Require moderation for comments', FALSE),
    ('enable_guest_comments', 'true', 'BOOLEAN', 'Allow guest comments on news', FALSE),
    ('enable_captcha', 'true', 'BOOLEAN', 'Enable captcha for guest comments', FALSE),
    ('adsense_enabled', 'false', 'BOOLEAN', 'Enable Google AdSense', FALSE),
    ('adsense_client_id', '', 'STRING', 'Google AdSense client ID', FALSE),
    ('analytics_enabled', 'true', 'BOOLEAN', 'Enable analytics tracking', FALSE);

-- Session/Token Blacklist (for JWT revocation)
CREATE TABLE token_blacklist (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    token_hash VARCHAR(255) NOT NULL,
    user_id BIGINT NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_token_hash (token_hash),
    INDEX idx_token_expires (expires_at)
) ENGINE=InnoDB;

-- =====================================================
-- VIEWS (For Common Queries)
-- =====================================================

-- Published News View
CREATE VIEW v_published_news AS
SELECT 
    n.*,
    u.full_name AS author_name,
    u.profile_pic AS author_pic,
    c.name AS category_name,
    c.slug AS category_slug
FROM news n
JOIN users u ON n.author_id = u.user_id
JOIN categories c ON n.category_id = c.category_id
WHERE n.status = 'PUBLISHED' AND n.deleted_at IS NULL;

-- Published Opinions View
CREATE VIEW v_published_opinions AS
SELECT 
    o.*,
    u.full_name AS author_name,
    u.profile_pic AS author_pic,
    u.bio AS author_bio,
    u.affiliation AS author_affiliation
FROM opinions o
JOIN users u ON o.author_id = u.user_id
WHERE o.status = 'PUBLISHED' AND o.deleted_at IS NULL;

-- Trending News View (based on views in last 7 days)
CREATE VIEW v_trending_news AS
SELECT 
    n.news_id,
    n.title,
    n.slug,
    n.cover_image,
    n.published_at,
    COUNT(nv.view_id) AS recent_views
FROM news n
LEFT JOIN news_views nv ON n.news_id = nv.news_id 
    AND nv.viewed_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
WHERE n.status = 'PUBLISHED' AND n.deleted_at IS NULL
GROUP BY n.news_id
ORDER BY recent_views DESC
LIMIT 10;

-- =====================================================
-- EVENTS (For Cleanup Tasks)
-- =====================================================

-- Enable Event Scheduler
SET GLOBAL event_scheduler = ON;

-- Cleanup Expired OTPs
CREATE EVENT IF NOT EXISTS cleanup_expired_otps
ON SCHEDULE EVERY 1 HOUR
DO
    DELETE FROM otp_verification WHERE expires_at < NOW();

-- Cleanup Old Audit Logs (keep 90 days)
CREATE EVENT IF NOT EXISTS cleanup_old_audit_logs
ON SCHEDULE EVERY 1 DAY
STARTS CURRENT_DATE + INTERVAL 1 DAY
DO
    DELETE FROM audit_logs WHERE created_at < DATE_SUB(NOW(), INTERVAL 90 DAY);

-- Cleanup Expired Blacklisted Tokens
CREATE EVENT IF NOT EXISTS cleanup_expired_tokens
ON SCHEDULE EVERY 1 HOUR
DO
    DELETE FROM token_blacklist WHERE expires_at < NOW();

-- =====================================================
-- END OF SCHEMA
-- =====================================================
