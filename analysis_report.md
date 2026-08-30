# BEFA Press — Comprehensive Project Analysis & System Architecture Report

> **Project Name:** BEFA Press (*Breaking Ethiopian Facts & Articles*)  
> **Repository:** Ermiyas-Tesfaye-Gebre/BEFA-Press  
> **Report Date:** August 30, 2026  
> **Platform Classification:** Enterprise Digital News, Intellectual Opinion Publishing, Content Moderation, and Real-Time Analytics Platform  

---

## Executive Summary

**BEFA Press** is a full-featured, cross-platform media and intellectual journalism ecosystem engineered specifically for the Ethiopian digital landscape. The platform bridges breaking news broadcasting with verified intellectual opinion writing, bilingual content moderation (Amharic & English), real-time engagement analytics, biometric identity verification for contributing writers, automated multi-platform social media syndication, and localized mobile/fintech integrations (including Ethio Telecom Telebirr payments).

The project is architected with a decoupled, enterprise-grade technology stack:
- **Backend API Layer:** Java 17 + Spring Boot 3.4.1 (RESTful micro-service style monolith with WebSockets)
- **Web Frontend:** React 18 + Vite + Tailwind CSS + Lucide Icons + Recharts
- **Mobile Client:** React Native 0.81 + Expo 54 (Expo Router v6) + NativeWind (Tailwind)
- **AI / Biometric Subsystem:** MediaPipe BlazeFace + OpenFace 128-dimensional deep neural network face embedding extractor with Euclidean distance deduplication
- **Data Persistence:** MySQL 8.0 with 30 JPA entities, Hibernate ORM, and automated schema migration
- **Infrastructure & Containerization:** Docker, Docker Compose (Dev/Prod), Nginx reverse proxy

---

## 1. High-Level System Architecture

```mermaid
graph TB
    subgraph Clients ["Client Applications"]
        WebPortal["Web Portal (React + Vite)"]
        AdminWeb["Admin SaaS Dashboard (React)"]
        WriterWeb["Intellectual Portal (React)"]
        MobileApp["Mobile App (React Native / Expo 54)"]
    end

    subgraph Gateway ["Reverse Proxy & Ingress"]
        Nginx["Nginx Reverse Proxy / Load Balancer"]
    end

    subgraph BackendCore ["Backend Core (Spring Boot 3.4.1)"]
        Security["Spring Security + JWT + OTP"]
        RESTControllers["REST Controllers (32 Controllers)"]
        WebSocketBroker["STOMP WebSocket Message Broker"]
        Services["Business Logic Layer (28 Services)"]
        Moderation["Bilingual Moderation Engine (Amharic & EN)"]
        SocialEngine["Async Social Media Publisher (TG/FB)"]
        PaymentEngine["Telebirr Payment Engine"]
    end

    subgraph AISubsystem ["AI & Biometric Engine"]
        FaceService["FaceVerificationService (Java ProcessBuilder)"]
        PythonScript["extract_face_descriptor.py (OpenCV / MediaPipe)"]
        BlazeFace["blaze_face_short_range.tflite (Face Detection)"]
        OpenFace["nn4.small2.v1.t7 (128-d Torch Embedding)"]
    end

    subgraph StorageLayer ["Data & Storage Layer"]
        MySQL[(MySQL 8.0 Database)]
        Cloudinary["Cloudinary CDN / Asset Store"]
        LocalStorage["Local File Storage (/uploads)"]
    end

    Clients -->|HTTP / HTTPS| Nginx
    Clients -->|WSS (WebSocket)| BackendCore
    Nginx --> RESTControllers
    RESTControllers --> Security
    Security --> Services
    Services --> Moderation
    Services --> SocialEngine
    Services --> PaymentEngine
    Services --> WebSocketBroker
    Services --> FaceService
    FaceService --> PythonScript
    PythonScript --> BlazeFace
    PythonScript --> OpenFace
    Services --> MySQL
    Services --> LocalStorage
    Services --> Cloudinary
```

---

## 2. Core Subsystems & Technical Breakdown

### 2.1 Backend Architecture (Spring Boot 3.4.1)

The backend provides a secure, reactive, and transactional REST API on port `9090` (and `8080` in dev). It incorporates 32 REST controllers, 28 business services, and 30 JPA entities.

#### Package Layout
- `com.befapress.config`: Security, CORS, WebSocket, DataSeeder, OpenAPI/Swagger, Interceptors.
- `com.befapress.controller`: Public endpoints, Admin suites, Intellectual portals, Chat, Moderation, Telebirr payments, File management, Analytics.
- `com.befapress.service`: Domain business logic, email/SMS pipelines, PDF/Word generation, biometrics, caching.
- `com.befapress.service.social`: Social sharing queue and platform publishers (Telegram, Facebook).
- `com.befapress.entity`: Database entity definitions and mappings.
- `com.befapress.repository`: Spring Data JPA repositories with custom JPQL queries.
- `com.befapress.security`: JWT filter, custom UserDetailsService, Token Provider with refresh tokens.

#### Key Backend Capabilities
1. **Multi-Tier Role-Based Security (RBAC):**
   - `ROLE_USER`: Read articles, submit comments, bookmark, like, follow authors.
   - `ROLE_INTELLECTUAL`: Submit opinions, engage in editorial review chat rooms, manage author profile.
   - `ROLE_EDITOR`: Review incoming submissions, moderate comments.
   - `ROLE_ADMIN`: Full CMS administration, category management, ads, analytics.
   - `ROLE_SUPER_ADMIN`: User lifecycle management, site settings, system configuration.
2. **Multi-Factor & OTP Authentication:**
   - Registration with email verification or SMS verification.
   - Login brute-force protection (locks account after 5 failed attempts, records login audit history).
   - JWT access tokens (24h) + Refresh tokens (7 days).
3. **Real-Time Communication:**
   - Spring WebSocket with STOMP broker for live dashboard analytics feeds and interactive editorial chat rooms between intellectuals and reviewers.
4. **Document Export Engine:**
   - High-fidelity PDF rendering via **iText 7** (`PdfExportService`).
   - Formatted Microsoft Word (.docx) export via **Apache POI** (`WordExportService`).
5. **Fintech & Payments:**
   - **Ethio Telecom Telebirr** Fabric payment gateway integration (merchant app ID, RSA private key signature generation, web checkout URL generation, and callback handlers).
   - Subscription management (Free, Premium, Enterprise tiers) with automated renewal schedulers.

---

### 2.2 Artificial Intelligence & Biometric Deduplication Subsystem

To ensure the integrity of the intellectual journalism community and prevent duplicate accounts or Sybil identities, BEFA Press uses a multi-stage facial verification pipeline:

```mermaid
sequenceDiagram
    participant User as Writer (Browser/Mobile)
    participant Front as Frontend (face-api.js)
    participant Back as Backend (AuthService)
    participant Py as Python Subprocess
    participant DB as MySQL (User Table)

    User->>Front: Aligns face in live webcam oval guide
    Front->>Front: Detects face bounding box & landmarks in real-time
    Front->>Back: Sends Base64 Face Image + Initial Descriptor
    Back->>Py: Launches extract_face_descriptor.py via ProcessBuilder
    Py->>Py: Runs BlazeFace (TFLite) -> Crops 96x96 RGB Face
    Py->>Py: Runs OpenFace (nn4.small2.v1.t7) -> Outputs 128-d Float Vector
    Py-->>Back: Returns normalized 128-d Embedding JSON
    Back->>DB: Fetches all existing Intellectual face descriptors
    Back->>Back: Computes Euclidean Distance against all stored vectors
    alt Distance < 0.5091
        Back-->>User: ❌ Error: Duplicate identity detected!
    else Distance >= 0.5091
        Back->>DB: Saves user record with facial biometric vector
        Back-->>User: ✅ Registration Accepted (Proceed to OTP)
    end
```

- **In-Browser Guidance:** `face-api.js` overlays a reactive oval guide, validating that the face is properly centered and fills at least 25% of the video canvas.
- **Server Verification:** OpenCV Torch DNN executes forward pass on `nn4.small2.v1.t7` model to extract 128-d facial embedding.
- **Anti-Fraud Math:** Calculates Euclidean distance against all registered intellectual profiles; rejects any registration with distance $< 0.5091$.

---

### 2.3 Bilingual Content Moderation Subsystem

BEFA Press features an automated NLP rule engine (`ContentModerationService.java`) built for bilingual moderation:

| Moderation Category | Amharic Detection Scope | English Detection Scope | Action / Enforcement |
| :--- | :--- | :--- | :--- |
| **Insults (ስድብ)** | ደደብ, ፋራ, ባለጌ, ገገማ, አተላ, ድንጋይ, ቆሻሻ, ደንቆሮ, ቂል... | idiot, moron, stupid, trash, scum, loser, stfu... | Flags comment, blocks automated publishing |
| **Hate Speech (ጥላቻ)** | ዘረኛ, ባንዳ, ፅንፈኛ, አክራሪ, ሰላቢ, የባንዳ ልጅ... | racist, terrorist, extremist, subhuman, vermin... | Immediate rejection & security audit log |
| **Threats (ዛቻ)** | ዋጋህን ታገኛለህ, ተጠንቀቅ, መጨረሻህ አያምርም, የት እንደምትኖር እናውቃለን... | kill you, hurt you, destroy you, watch your back... | Hard block & notification to administration |
| **Mockery (ማጣጣል)** | እንቶ ፈንቶ, ቆሻሻ ጽሁፍ, ጨቅላ, የውሃ ሽታ, ቅዠት, የህፃን ወሬ... | joke, laughable, ridiculous, nonsense, garbage... | Moderation queue review |
| **Ad Hominem (ስብዕና ማጉደፍ)** | ሆዳም, ሌባ, መልክ ጥፉ, አስቀያሚ, የመንደር ወሬኛ, ለጥቅም ያደረ... | ugly, fat, corrupt, liar, hypocrite, fraud, puppet... | Moderation queue review |
| **Off-Topic (ከአውድ ውጪ)** | በሬ ወለደ, ምን አገናኘው, ሌላ አጀንዳ, አጀንዳ አስቀያሪ... | off topic, irrelevant, what does this have to do with... | Downgrades comment ranking |

- Custom regex patterns and dynamic rules can be created, updated, or removed in real time via the Admin SaaS UI (`/admin/comments` & `/admin/moderation`).

---

### 2.4 Social Media Automated Syndication Subsystem

BEFA Press automatically syndicates published articles across digital social platforms:
- **Async Queue:** `SocialShareQueue` persists share tasks with status tracking (`PENDING`, `PROCESSING`, `SUCCESS`, `FAILED`) and auto-retries up to 3 times.
- **Telegram Bot Publisher:** Generates Telegram channel posts with formatted HTML captions, inline read-more buttons, and article thumbnails.
- **Facebook Publisher:** Publishes articles directly to Facebook Pages via Graph API with OpenGraph image cards and link previews.

---

### 2.5 Web Frontend Architecture (React 18 + Vite)

The frontend is a responsive Single Page Application with over 26 pages and 24 reusable components:

- **Public Portal:**
  - `Home.jsx`: Dynamic hero banner, breaking news ticker, trending articles, category highlights, latest opinions.
  - `NewsDetail.jsx` / `OpinionDetail.jsx`: Article reading view, dynamic font sizing, TTS/audio integration hooks, social sharing, nested comments, like and bookmark toggles.
  - `Register.jsx`: Multi-step registration wizard with integrated live camera facial capture, biometric feedback, and SMS/Email OTP verification.
  - `DonatePage.jsx`: Integrated Telebirr donation workflows.
- **Admin Management Suite (`/admin`):**
  - Modern SaaS layout with glassmorphic cards, live charts (Recharts), and dark/light modes.
  - `Dashboard.jsx`: Live page hits, active users, pending articles, and system activity timeline.
  - `Analytics.jsx`: 31 distinct metrics endpoints (hourly/daily traffic, device splits, geographic maps, bounce rates).
  - `NewsManagement.jsx` & `OpinionManagement.jsx`: Full content lifecycle moderation (Draft $\to$ Pending $\to$ Published $\to$ Archived).
  - `SocialMediaSettings.jsx` & `CloudinarySettings.jsx`: Live credential and channel configuration.
- **Intellectual Writer Portal (`/intellectual`):**
  - `CreateOpinion.jsx` / `EditOpinion.jsx`: Rich-text editor for submitting op-eds.
  - `ChatPage.jsx`: Real-time WebSocket discussion room with editors for iterative editorial revisions and file attachments.

---

### 2.6 Mobile Application (React Native / Expo 54)

The mobile client (`/mobile`) delivers a native experience for iOS and Android:

- **Routing & Framework:** Powered by **Expo Router v6** (file-based routing) and React Native 0.81.
- **Styling & Theming:** **NativeWind v4** (Tailwind CSS) with full support for Light/Dark mode themes (`ThemeContext.tsx`).
- **Offline First & Resilience:** Integrated `CacheService.ts` and NetInfo connectivity listener (`OfflineContext.tsx`) for reading cached articles during network downtime.
- **Accessibility & Customization:** Dedicated `FontSizeContext.tsx` allowing users to scale article typography dynamically, category interest personalizer (`CategoryPreferences.ts`), and localized Amharic/English strings (`LanguageContext.tsx`).
- **Interactive UI Components:**
  - `ParallaxHeader.tsx` & `ReadingProgress.tsx` on article view screens.
  - `AnimatedLikeButton.tsx` (spring animations via React Native Reanimated).
  - `CommentsSection.tsx` with nested reply trees, moderation flag modals, and live submission.
  - Push notification token registration with backend (`NotificationService.ts`).

---

## 3. Database Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USER ||--o{ NEWS : writes
    USER ||--o{ OPINION : writes
    USER ||--o{ COMMENT : posts
    USER ||--o{ BOOKMARK : saves
    USER ||--o{ ARTICLE_LIKE : likes
    USER ||--o{ LOGIN_HISTORY : logs
    USER ||--o{ NOTIFICATION : receives
    USER }|--|| ROLE : belongs_to
    USER }|--o| DEPARTMENT : assigned_to

    NEWS ||--o{ COMMENT : has
    NEWS }|--|| CATEGORY : categorized_under
    NEWS ||--o{ PAGE_HIT : tracks_views
    NEWS ||--o{ SOCIAL_SHARE_QUEUE : syndicates

    OPINION ||--o{ PAGE_HIT : tracks_views
    OPINION ||--o{ SOCIAL_SHARE_QUEUE : syndicates
    OPINION ||--o| CHAT_ROOM : has_editorial_review

    COMMENT ||--o{ COMMENT_REPORT : flagged_by

    CHAT_ROOM ||--o{ CHAT_MESSAGE : contains
    CHAT_ROOM ||--o{ CHAT_PARTICIPANT : has_members

    USER {
        bigint id PK
        string email UK
        string password_hash
        string full_name
        string phone_number
        string role FK
        string status
        boolean is_email_verified
        boolean is_verified
        text face_descriptor
        string face_image
        datetime created_at
    }

    NEWS {
        bigint id PK
        string title
        string slug UK
        longtext content
        string status
        bigint category_id FK
        bigint author_id FK
        bigint view_count
        datetime published_at
    }

    OPINION {
        bigint id PK
        string title
        string slug UK
        longtext content
        string status
        bigint author_id FK
        datetime created_at
    }

    PAGE_HIT {
        bigint id PK
        string entity_type
        bigint entity_id
        string session_id
        string ip_address
        string device
        string country
        datetime created_at
    }
```

---

## 4. Key Configurations & Environment Variables

| Variable | Description | Default / Example Value |
| :--- | :--- | :--- |
| `SERVER_PORT` | Backend HTTP Port | `9090` |
| `SPRING_DATASOURCE_URL` | MySQL Connection URL | `jdbc:mysql://localhost:3306/befa_press` |
| `DB_USERNAME` / `DB_PASSWORD` | Database Credentials | `root` / `Ermi12345` |
| `JWT_SECRET` | HMAC-SHA 256-bit Secret Key | `5r4E2qT4h5y6w7u8i9o0p1q2s3t4u5v6w7x8y9z0a1b=` |
| `TELEBIRR_APP_ID` | Telebirr Fabric App ID | Configured in `application.yml` |
| `TELEBIRR_APP_SECRET` | Telebirr Merchant Secret | Configured in `application.yml` |
| `TELEBIRR_PRIVATE_KEY` | RSA Private Key for Payment Signatures | Standard PKCS#8 Key String |
| `CLOUDINARY_URL` | Cloudinary Storage URI | Configured via Admin Settings UI |
| `MAIL_HOST` / `MAIL_USERNAME` | SMTP Relay Config | `smtp.gmail.com` / `befapress@gmail.com` |

---

## 5. Summary Matrix of Platform Features

| Feature Domain | Web Portal | Admin Dashboard | Intellectual Portal | Mobile App |
| :--- | :---: | :---: | :---: | :---: |
| **Breaking News Browsing** | ✅ | ✅ | ✅ | ✅ |
| **Category Filtering & Search** | ✅ | ✅ | ✅ | ✅ |
| **Bilingual Support (Amharic / EN)** | ✅ | ✅ | ✅ | ✅ |
| **Interactive Nested Comments** | ✅ | ✅ | ✅ | ✅ |
| **Bilingual NLP Content Moderation** | ✅ | ✅ | ✅ | ✅ |
| **Biometric Face Capture & Deduplication** | ✅ | ❌ | ✅ | ❌ (Web Wizard) |
| **Live Article Review Chat Rooms** | ❌ | ✅ | ✅ | ❌ |
| **Real-time Traffic & Analytics** | ❌ | ✅ (WebSocket) | ❌ | ❌ |
| **Social Media Auto-Publishing (TG/FB)** | ❌ | ✅ (Config) | ❌ | ❌ |
| **Document Export (PDF / Word)** | ✅ | ✅ | ✅ | ❌ |
| **Telebirr & Localized Donations** | ✅ | ✅ (Ledger) | ❌ | ❌ |
| **Offline Article Caching** | ❌ | ❌ | ❌ | ✅ |
| **Dynamic Typography / Font Sizing** | ✅ | ❌ | ❌ | ✅ |
| **Push Notifications** | ❌ | ✅ (Sender) | ❌ | ✅ (Receiver) |

---

## 6. Advertisement & Monetization Engine

The report previously covered subscriptions and Telebirr payments but **did not document** the full-featured advertisement management subsystem.

### 6.1 Advertisement Entity & Ad Types

The platform supports a rich, multi-format advertising system via the `Advertisement` entity (30+ fields):

| Ad Type | Description | Content Source |
| :--- | :--- | :--- |
| `DISPLAY_IMAGE` | Banner / sidebar images | `imageUrl` (Cloudinary or local) |
| `DISPLAY_SCRIPT` | AdSense / Programmatic (HTML/JS embed) | `scriptContent` (raw `<script>` tag) |
| `NATIVE` | In-feed native ads matching editorial style | `heading`, `description`, `ctaText`, `imageUrl` |
| `VIDEO` | Video pre-roll / in-article video ads | `videoUrl` |
| `INTERSTITIAL` | Popup / sticky overlay ads | `imageUrl`, `targetUrl` |

### 6.2 Placement Zones & Behavior

Each ad is assigned to a **placement zone** and a **behavior mode**:

| Placement Zone | Typical Sizes | Behavior Options |
| :--- | :--- | :--- |
| `LEADERBOARD` (Top horizontal) | 728×90, 970×90 | STATIC, CAROUSEL |
| `HERO_BANNER` (Above headline) | 970×250, 1200×300 | STATIC, SLIDING |
| `SIDEBAR_SKYSCRAPER` (Right column) | 160×600, 300×600 | STATIC, STICKY |
| `INLINE_ARTICLE_TOP / MID / BOTTOM` | 300×250, 336×280 | STATIC, DYNAMIC |
| `FOOTER_BANNER` (Page bottom) | 728×90 | STATIC, ROTATING |
| `IN_FEED` (Between news items) | Native sizing | STATIC |
| `POPUP` (Overlay) | Custom | STATIC |

### 6.3 Ad Analytics & Management

- **Impression/Click Tracking:** Each `Advertisement` entity tracks `views` and `clicks` counters, enabling CTR calculation.
- **Scheduling:** Ads support `startDate` / `endDate` with statuses: `ACTIVE`, `INACTIVE`, `EXPIRED`, `SCHEDULED`.
- **Media Editor:** The frontend includes a `MediaEditorModal.jsx` component integrating `react-easy-crop` for Cloudinary media transformations (crop, resize) before ad upload.
- **Admin UI:** `AdManagement.jsx` (829 lines) provides a comprehensive CRUD interface with zone-specific size presets, behavior selectors, and live preview.
- **Public Rendering:** `AdRender.jsx` renders ads contextually based on zone and type in the public portal.

---

## 7. Notification & Newsletter Subsystem

### 7.1 In-App Notifications

- **Backend:** `NotificationService.java` → `NotificationController.java` provides real-time in-app notifications stored in the `notifications` table.
- **Frontend:** `NotificationDropdown.jsx` renders a bell-icon dropdown with unread badge, notification list, and mark-as-read functionality.
- **Admin:** `Notifications.jsx` admin page allows sending targeted push notifications to user segments.

### 7.2 Push Notifications (Mobile)

- **Device Token Registration:** `DeviceToken` entity stores FCM tokens per user, with fields for `platform` (ANDROID, IOS, WEB), `deviceName`, `isActive`, and `lastUsedAt`.
- **Backend Service:** `DeviceTokenService.java` manages token lifecycle (register, deactivate stale tokens).
- **Controller:** `PushNotificationController.java` exposes endpoints for token registration and broadcast push notifications.
- **Mobile Client:** `NotificationService.ts` in the mobile app handles Expo push notification token registration and permission management.

### 7.3 Newsletter & Email Campaigns

- **Email Service:** `EmailService.java` (27,624 bytes — one of the largest service classes) handles:
  - OTP verification emails
  - Welcome emails for new registrations
  - Subscription confirmation and renewal reminder emails
  - Weekly promotional newsletter campaigns (triggered by `SubscriptionScheduler`)
- **Newsletter Controller:** `NewsletterController.java` exposes public-facing subscribe/unsubscribe endpoints.
- **SMS Channel:** `SmsService.java` integrates with the **TextBee** SMS gateway API for phone-based OTP delivery (Ethiopian mobile numbers).

---

## 8. Audit Logging & Security Trail

### 8.1 Audit Log Entity

The `AuditLog` entity captures a detailed forensic trail of all administrative actions:

| Field | Purpose |
| :--- | :--- |
| `user` / `performedByName` | Who performed the action |
| `targetUserId` / `targetUserName` | Who was affected |
| `action` | Action type (e.g., `ROLE_CHANGE`, `USER_BAN`, `ARTICLE_DELETE`) |
| `entityType` / `entityId` | Target entity reference |
| `oldValue` / `newValue` | JSON snapshots of state before/after (stored as `JSON` column type) |
| `ipAddress` / `userAgent` | Client forensics |
| `details` | Free-text description |

### 8.2 Activity Logging

- **`ActivityLog` entity:** Lightweight event stream for recent system activity (used in the Dashboard timeline).
- **`ActivityLogService.java`:** Records user actions (login, publish, comment, etc.) and feeds the admin dashboard's activity timeline.

### 8.3 Login History

- **`LoginHistory` entity:** Records every login attempt with timestamp, IP, device, and success/failure status.
- **`LoginHistoryController.java`:** Admin-accessible endpoint to review user login audit trails.

---

## 9. User Preferences & Personalization Engine

The `UserPreferences` entity (one-to-one with `User`) provides per-user personalization:

| Category | Preferences | Defaults |
| :--- | :--- | :--- |
| **Notification** | `pushEnabled`, `notifyBreakingNews`, `notifyNewOpinions`, `notifyComments`, `notifyLikes`, `emailNotifications` | Push on, Breaking news on, Comments on |
| **Display** | `language` (en/am), `fontSize` (small/medium/large), `darkMode` | English, Medium, Light |
| **Content** | `preferredCategories` (comma-separated IDs) | None |

- **API:** `UserPreferencesController.java` + `UserPreferencesService.java` expose GET/PUT endpoints for preference management.
- **Mobile Sync:** The mobile app mirrors these preferences locally via `CategoryPreferences.ts` and `FontSizeContext.tsx`.

---

## 10. Mobile-Specific Advanced Features

### 10.1 Reading History & Continue Reading

`ReadingHistory.ts` provides a fully local reading tracker:
- Tracks up to **50 articles** with slug, title, image, type (news/opinion), category, read timestamp, and **scroll progress** (0–1).
- `getContinueReading()` returns unfinished articles (progress < 90%) for a "Continue Reading" shelf.
- `calculateReadingTime()` estimates reading duration based on word count (200 WPM).

### 10.2 Accessibility Framework

`AccessibilityContext.tsx` integrates with native OS accessibility APIs:
- **High Contrast Mode:** Increases color contrast ratios for visually impaired users.
- **Larger Touch Targets:** Scales minimum touch target from 44px → 56px.
- **Reduced Motion:** Detects system `prefers-reduced-motion` and disables animations.
- **Screen Reader Integration:** Listens for `AccessibilityInfo.isScreenReaderEnabled()` to adapt UI.
- **`useAccessibleAnimation()` hook:** Returns animation config that respects reduced-motion preferences.

### 10.3 Design Token System

`design.ts` defines a comprehensive design token library:
- **Color Palettes:** 10-shade primary (Blue `#1E41EB`) and accent (Orange `#e65100`) scales, semantic colors (success, warning, error, info), and dark-mode tokens.
- **Gradients:** 7 named gradients including `glass` and `darkGlass` for glassmorphism.
- **Shadows:** 4 elevation levels (sm → xl) plus a parametric `glow()` function.
- **Typography:** Size scale (xs 12px → 4xl 36px), line-height tokens (tight, normal, relaxed).
- **Animation Constants:** Timing (fast 150ms, normal 300ms, slow 500ms), spring physics (gentle, bouncy, stiff), and easing curves.

### 10.4 Reusable UI Primitives

The `components/ui/` directory provides:
- `GlassCard.tsx`: Glassmorphic card component with `expo-blur` backdrop.
- `AnimatedButton.tsx`: Button with spring press animation via Reanimated.
- `SkeletonLoader.tsx`: Content placeholder with shimmer animation for loading states.

### 10.5 Mobile Screens & Navigation

| Tab | Screen | Purpose |
| :--- | :--- | :--- |
| Home | `(tabs)/index.tsx` | Breaking news feed, trending articles |
| Categories | `(tabs)/categories.tsx` | Category browser with topic filters |
| Settings | `(tabs)/settings.tsx` | User preferences, accessibility, theme |
| — | `bookmarks.tsx` | Saved articles offline-ready list |
| — | `opinions.tsx` | Opinion feed and browsing |
| — | `search.tsx` | Full-text article search |
| — | `login.tsx` / `register.tsx` | Auth screens (registration: 21,496 bytes — extensive) |
| — | `news/[slug].tsx` | Article detail with parallax header |
| — | `opinion/[slug].tsx` | Opinion detail |
| — | `category/[slug].tsx` | Category-filtered article listing |

### 10.6 EAS Build & Distribution

The project is configured for **Expo Application Services (EAS)** cloud builds:
- **Development:** Development client with internal distribution.
- **Preview:** Internal distribution (QA/testing).
- **Production:** Auto-incrementing version numbers and app store submission.
- **Package ID:** `com.befapress.mobile`
- **Deep Linking Scheme:** `befapress://`

---

## 11. SEO, Open Graph & Typography Infrastructure

### 11.1 HTML Meta Tags

The frontend `index.html` includes comprehensive SEO markup:
- **Standard Meta:** `<meta name="description">`, `<meta name="keywords">`, `<meta name="author">`
- **Open Graph (Facebook):** `og:type`, `og:url`, `og:title`, `og:description`, `og:image`
- **Twitter Cards:** `twitter:card` (summary_large_image), `twitter:url`, `twitter:title`, `twitter:description`

### 11.2 Custom Typography Stack

Four Google Fonts are loaded with font-display swap:
- **Inter** (400, 500, 600, 700): Primary UI font for Latin text
- **Outfit** (500, 600, 700): Display/heading font
- **Noto Sans Ethiopic** (400, 500, 600, 700): Amharic body text
- **Noto Serif Ethiopic** (400, 700): Amharic serif/article text

### 11.3 Bilingual Site Settings (Backend-driven)

The `SiteSettings` entity supports SEO at the CMS level:
- `metaDescription` / `metaDescriptionAmharic`: Backend-configurable meta descriptions.
- `defaultOgImage`: Default OpenGraph image for social sharing.
- `siteName` / `siteNameAmharic`, `tagline` / `taglineAmharic`: Bilingual branding strings.

---

## 12. Rich-Text Editing Stack

The frontend integrates **three** rich-text editors, providing flexibility for different editorial workflows:

| Editor | Package | Use Case |
| :--- | :--- | :--- |
| **CKEditor 5** | `@ckeditor/ckeditor5-react` v11 | Classic build — used in `CKEditorWrapper.jsx` |
| **TinyMCE** | `@tinymce/tinymce-react` v6.3 | Full-featured editor — used in `TinyMCEEditor.jsx` |
| **React Quill** | `react-quill` v2 | Lightweight rich-text — used in `QuillEditor.jsx` |
| **Multi-Editor** | Custom `MultiEditor.jsx` | Tab-based editor switcher allowing users to pick their preferred editor |

---

## 13. Scheduled Background Jobs

| Job | Cron Expression | Service Method | Purpose |
| :--- | :--- | :--- | :--- |
| Subscription Lifecycle | `0 0 6 * * *` (daily 6 AM) | `processExpiringSubscriptions()` + `processExpiredSubscriptions()` | Sends 3-day expiry reminders; marks expired subscriptions |
| Weekly Promotional Emails | `0 0 9 * * MON` (Monday 9 AM) | `sendWeeklyPromotionalEmails()` | Dispatches newsletter campaign to active subscribers |
| Live Analytics Broadcast | `fixedRate = 10000` (every 10s) | `LiveAnalyticsService.broadcastLiveAnalytics()` | WebSocket push of active users, page views/minute, device breakdown |

### Startup Data Migration Runners

- **`DataSeeder`** (`CommandLineRunner`): Seeds roles, default admin users, categories, sample news, opinions, comments, page hits, social configs, and notifications. Also runs a schema migration to widen the `ip_address` column to `VARCHAR(100)`.
- **`OpinionStatusFixer`** (`CommandLineRunner`): One-time migration that converts legacy `APPROVED` opinion statuses to `PUBLISHED`.

---

## 14. Maintenance Mode & Site Configuration

The platform supports runtime **maintenance mode** via the `MaintenanceInterceptor`:
- When `SiteSettings.maintenanceMode = true`, all non-critical API endpoints return HTTP `503 Service Unavailable`.
- **Exempted paths:** `/api/v1/auth`, `/api/v1/admin`, `/api/v1/public/settings`, Swagger endpoints.
- **Admin UI:** The `Settings.jsx` admin page provides toggle controls for maintenance mode along with:
  - `analyticsEnabled`: Enable/disable page hit tracking.
  - `commentsEnabled`: Global comment toggle.
  - `registrationEnabled`: Open/close registration.
  - Branding fields (logo, favicon, tagline) and localization (timezone, date/time format).
  - Contact information and social links (JSON stored in MySQL `JSON` column).
  - Subscription configuration (`subscriptionDays`, `expiryReminderDays`).

---

## 15. Global Error Handling & Exception Architecture

### 15.1 Exception Hierarchy

| Exception Class | HTTP Status | Usage |
| :--- | :--- | :--- |
| `ResourceNotFoundException` | 404 Not Found | Entity lookup failures (articles, users, categories) |
| `BadRequestException` | 400 Bad Request | Validation failures, malformed input |
| `BadCredentialsException` (Spring) | 401 Unauthorized | Login failures |
| `AccessDeniedException` (Spring) | 403 Forbidden | Role-based access violations |
| `MethodArgumentNotValidException` | 400 (field-level errors) | Bean Validation (`@Valid`) constraint violations |
| Unhandled `Exception` (catch-all) | 500 Internal Server Error | Unexpected errors with full message logging |

### 15.2 Unified Error Response Format

All errors follow a consistent JSON structure:
```json
{
  "timestamp": "2026-08-30T12:00:00",
  "status": 404,
  "error": "Not Found",
  "message": "News not found with id: 42"
}
```

Validation errors additionally include a nested `errors` map with per-field messages.

---

## 16. DTO Architecture & API Contract Layer

The backend employs a thorough DTO pattern separating API contracts from JPA entities:

| DTO Category | Count | Examples |
| :--- | :--- | :--- |
| **Request DTOs** | 23 | `RegisterRequest`, `CreateNewsRequest`, `PaymentRequest`, `SocialConfigRequest`, `UpdateSettingsRequest` |
| **Response DTOs** | 24 | `AuthResponse`, `NewsResponse`, `OpinionResponse`, `SiteSettingsResponse`, `UserAdminResponse`, `PageResponse` |
| **Analytics DTOs** | 15 | `DashboardOverviewDTO`, `TrafficDataDTO`, `TopArticleDTO`, `CategoryPerformanceDTO`, `AuthorPerformanceDTO`, `LiveAnalyticsDTO`, `AdPerformanceDTO` |
| **Dashboard DTOs** | 1 | `DashboardStatsDTO` |

---

## 17. Frontend Internationalization (i18n)

### 17.1 Web i18n Stack

- **Framework:** `i18next` v25.7 + `react-i18next` v16.5 + `i18next-browser-languagedetector` v8.2
- **Locale Files:** `en.json` (5,233 bytes) and `am.json` (7,511 bytes — Amharic strings are longer due to Ge'ez script).
- **UI:** `LanguageSwitcher.jsx` component provides an inline language toggle.

### 17.2 Mobile i18n

- **`LanguageContext.tsx`:** React Context provider with AsyncStorage persistence for language preference.
- **Translation index:** `lib/i18n/index.ts` bootstraps localized strings.

---

## 18. Frontend API Layer Architecture

The frontend organizes all API calls into 17 domain-specific modules under `src/api/`:

| API Module | Scope |
| :--- | :--- |
| `axios.js` | Shared Axios instance with JWT interceptor & refresh token handling |
| `authApi.js` | Login, register, OTP, password reset |
| `newsApi.js` | CRUD + publish/archive news articles |
| `opinionApi.js` | CRUD + editorial status management |
| `commentApi.js` | Comments (CRUD, nested replies, reporting) |
| `categoryApi.js` | Category listing |
| `analyticsApi.js` | 31 analytics endpoints |
| `dashboardApi.js` | Dashboard statistics |
| `adminApi.js` | Admin user management, departments |
| `userAdminApi.js` | User CRUD, role changes, status updates |
| `moderationApi.js` | Moderation rules CRUD |
| `socialMediaApi.js` | Social platform config & share management |
| `chatApi.js` | Chat rooms, messages, participants |
| `cloudinaryApi.js` | Cloudinary configuration |
| `settingsApi.js` | Site settings |
| `adApi.js` | Advertisement CRUD |
| `subscriptionApi.js` | Newsletter subscriptions |

The frontend also includes a **custom hook** `useLiveAnalytics.js` for WebSocket-based live analytics data consumption.

---

## 19. Analytics Dashboard Visualization Components

The admin analytics dashboard is composed of modular chart components:

### Chart Components (`components/admin/AnalyticsCharts/`)
| Component | Visualization |
| :--- | :--- |
| `TrafficChart.jsx` | Line/area chart of page views over time |
| `DeviceDonut.jsx` | Donut chart of device type distribution |
| `GeoBarChart.jsx` | Bar chart of geographic traffic distribution |
| `GeoHeatmap.jsx` | Geographic heatmap using `react-simple-maps` |
| `CategoryPieChart.jsx` | Pie chart of content by category |

### Analytics Section Components (`components/admin/analytics/`)
| Component | Dashboard Section |
| :--- | :--- |
| `AudienceTrafficSection.jsx` | Traffic trends, active users, bounce rates |
| `ContentPerformanceSection.jsx` | Article engagement, top articles, read time |
| `EditorialStatsSection.jsx` | Editorial pipeline metrics, author productivity |
| `MonetizationSection.jsx` | Ad revenue, subscription metrics, donation tracking |

---

## 20. Additional Public Web Pages

Beyond the core news/opinion pages, the web portal includes **10 additional public pages** not previously listed:

| Page | File | Purpose |
| :--- | :--- | :--- |
| About | `AboutPage.jsx` | Mission, values (Accuracy, Independence, Excellence, Inclusivity) |
| Contact | `ContactPage.jsx` | Contact form, address, social links |
| Advertise | `AdvertisePage.jsx` | Advertising partnership inquiry page |
| Careers | `CareersPage.jsx` | Job listings and application |
| Privacy Policy | `PrivacyPage.jsx` | Data privacy policy |
| Terms of Service | `TermsPage.jsx` | Terms and conditions |
| Cookie Policy | `CookiePage.jsx` | Cookie usage policy |
| Forgot Password | `ForgotPassword.jsx` | Password reset request flow |
| Reset Password | `ResetPassword.jsx` | Password reset with token |
| Search Results | `SearchResults.jsx` | Full-text search results page |

---

## 21. Database & Infrastructure Details

### 21.1 Connection Pooling (HikariCP)

| Parameter | Value |
| :--- | :--- |
| `maximum-pool-size` | 10 |
| `minimum-idle` | 5 |
| `idle-timeout` | 300,000 ms (5 minutes) |
| `connection-timeout` | 20,000 ms (20 seconds) |

### 21.2 Docker Infrastructure

| Service | Image / Build | Exposed Port | Key Volumes |
| :--- | :--- | :--- | :--- |
| `mysqldb` | `mysql:8.0` | 3307→3306 | `mysql_data`, `init-scripts` (SQL seed) |
| `backend` | Custom (`Dockerfile`) | 9090 | `uploads_data` |
| `frontend` | Custom (`Dockerfile`) → Nginx | 3000→80 | — |

- **Dev Mode** (`docker-compose.dev.yml`): Adds source code volume mounts for hot-reload, Maven repo caching, debug port `5005`, and Vite HMR proxy configuration.
- **Nginx Configuration:** Reverse proxy with three location blocks: `/` (SPA fallback), `/api` (backend proxy with `X-Real-IP` headers), `/ws` (WebSocket upgrade), `/uploads` (file proxy).
- **Database Backup:** A `database_backup/` directory contains full MySQL dumps (`befa_press_backup_2026-01-28.sql`, 1.07 MB) with a README documenting the backup/restore process.
- **Init Scripts:** `init-scripts/01-dump.sql` (792 KB) seeds the database on first Docker container creation.

### 21.3 Startup Scripts

| Script | Location | Purpose |
| :--- | :--- | :--- |
| `start_app.bat` | `scripts/` | Windows batch script that sets `JAVA_HOME`, `M2_HOME`, and launches both backend (Maven) and frontend (npm) in separate terminal windows |
| `start_dev.bat` | `scripts/` | Abbreviated development startup script |

### 21.4 OpenAPI / Swagger Integration

- **Library:** `springdoc-openapi-starter-webmvc-ui` v2.8.5
- **API Docs Endpoint:** `/api-docs`
- **Swagger UI:** `/swagger-ui.html`
- **Config:** `OpenAPIConfig.java` provides server metadata and API grouping.

---

## 22. Verification & Testing Infrastructure

The project includes an extensive suite of manual verification scripts:

| Script | Language | Purpose |
| :--- | :--- | :--- |
| `test_all_endpoints.ps1` | PowerShell | Comprehensive API endpoint smoke tests |
| `test_analytics.ps1` / `.py` | PowerShell / Python | Analytics endpoint verification |
| `test_auth_endpoints.ps1` | PowerShell | Authentication flow testing (login, OTP, refresh) |
| `test_refresh.ps1` | PowerShell | JWT refresh token cycle testing |
| `verify_dashboard.ps1` | PowerShell | Dashboard data integrity verification |
| `verify_delete_category.ps1` | PowerShell | Category deletion cascade verification |
| `verify_users.ps1` | PowerShell | User management verification |
| `verify_analytics.ps1` / `.py` | PowerShell / Python | Analytics data accuracy checks |
| `test-chat.js` / `.ps1` | JavaScript / PowerShell | WebSocket chat functionality testing |
| `test-telegram.js` | JavaScript | Telegram bot publishing verification |
| `verify_fix.js` | JavaScript | Bug fix verification |
| `verify_opinion_full.js` / `_id.js` | JavaScript | Opinion CRUD and ID resolution tests |
| `test-fb.cjs` / `test-login.cjs` | JavaScript | Facebook publishing and login flow tests |

---

## 23. Complete Dependency Version Matrix

### Backend (Java / Maven)

| Dependency | Version | Purpose |
| :--- | :--- | :--- |
| Java | 17 | Language runtime |
| Spring Boot | 3.4.1 | Application framework |
| Spring Security | (managed) | Authentication & authorization |
| Spring Data JPA | (managed) | ORM / data access |
| Spring WebSocket | (managed) | STOMP real-time messaging |
| Spring Mail | (managed) | SMTP email dispatch |
| Spring Validation | (managed) | Bean validation (`@Valid`) |
| MySQL Connector/J | (managed) | Database driver |
| JJWT | 0.12.3 | JWT token generation/validation |
| iText 7 | 8.0.2 | PDF document generation |
| Apache POI | 5.2.5 | Word (.docx) document generation |
| springdoc-openapi | 2.8.5 | Swagger/OpenAPI documentation |
| Cloudinary SDK | 1.32.0 | Cloud image/video storage |
| H2 Database | (managed) | In-memory testing database |
| Lombok | (managed) | Boilerplate reduction |
| Spring Boot DevTools | (managed) | Hot-reload in development |

### Frontend (React / Vite)

| Dependency | Version | Purpose |
| :--- | :--- | :--- |
| React | 18.2.0 | UI framework |
| React DOM | 18.2.0 | DOM rendering |
| Vite | 5.0.8 | Build tool & dev server |
| React Router DOM | 6.21.1 | Client-side routing |
| Tailwind CSS | 3.4.0 | Utility-first CSS |
| Axios | 1.13.6 | HTTP client |
| Recharts | 3.6.0 | Data visualization charts |
| Lucide React | 0.303.0 | Icon library |
| face-api.js | 0.22.2 | Browser-side facial detection |
| react-webcam | 7.2.0 | Camera capture |
| react-quill | 2.0.0 | Rich-text editor |
| CKEditor 5 React | 11.0.1 | Rich-text editor |
| TinyMCE React | 6.3.0 | Rich-text editor |
| react-hook-form | 7.49.2 | Form state management |
| react-hot-toast | 2.4.1 | Toast notifications |
| react-share | 5.0.3 | Social sharing buttons |
| react-simple-maps | 3.0.0 | Geographic map visualization |
| react-easy-crop | 5.5.6 | Image cropping |
| @stomp/stompjs | 7.2.1 | WebSocket STOMP client |
| sockjs-client | 1.6.1 | WebSocket fallback |
| i18next | 25.7.4 | Internationalization framework |
| react-i18next | 16.5.2 | React i18n bindings |
| dayjs | 1.11.10 | Date manipulation |
| clsx | 2.0.0 | Conditional CSS classes |
| rc-slider | 11.1.9 | Range/slider input |
| react-icons | 5.5.0 | Additional icon sets |
| react-query | 3.39.3 | Server-state caching |
| @heroicons/react | 2.2.0 | Heroicons |
| ESLint | 8.55.0 | Code linting |

### Mobile (React Native / Expo)

| Dependency | Version | Purpose |
| :--- | :--- | :--- |
| React | 19.1.0 | UI framework |
| React Native | 0.81.5 | Mobile framework |
| Expo | 54.0.33 | Development platform |
| Expo Router | 6.0.23 | File-based routing |
| NativeWind | 4.2.1 | Tailwind for RN |
| Tailwind CSS | 3.4.19 | Styling engine |
| React Native Reanimated | 4.1.1 | Animations |
| Axios | 1.13.4 | HTTP client |
| @react-native-async-storage | 2.2.0 | Local persistence |
| @react-native-community/netinfo | 11.5.2 | Network connectivity |
| expo-notifications | 0.32.16 | Push notifications |
| expo-blur | 15.0.8 | Blur/glassmorphism effects |
| expo-haptics | 15.0.8 | Haptic feedback |
| expo-image-picker | 17.0.10 | Image selection |
| expo-linear-gradient | 15.0.8 | Gradient backgrounds |
| react-native-render-html | 6.3.4 | HTML content rendering |
| react-native-webview | 13.16.0 | In-app browser |
| @expo/vector-icons | 15.0.3 | Icon library |
| @native-html/iframe-plugin | 2.6.1 | Iframe rendering |
| TypeScript | 5.9.2 | Type checking |

---

## 24. Recommendations & Roadmap for Future Evolution

1. **Full-Text Search Engine Integration:**
   - As article volume scales, consider introducing **Elasticsearch** or **MeiliSearch** alongside MySQL fulltext indexes to support fuzzy search in both Ge'ez (Amharic) script and English.
2. **Distributed Caching with Redis:**
   - Hot news articles and trending statistics can benefit from a Redis caching layer (`@Cacheable`) with cache-eviction policies on article publication.
3. **Mobile Biometric Authentication:**
   - Extend the facial recognition / biometric onboarding flow to the React Native app using `expo-camera` or `react-native-vision-camera`.
4. **Automated CI/CD Workflows:**
   - Establish GitHub Actions pipelines to run JUnit integration tests, linting (`eslint`), and automated container builds upon pull requests.
5. **Externalize Secrets & API Keys:**
   - The current codebase embeds several sensitive values (TextBee API key, SMTP App Password, JWT secret, Telebirr private key) directly in source files. Migrate these to a secrets manager (e.g., HashiCorp Vault, AWS Secrets Manager) or `.env` files excluded from version control.
6. **Unit & Integration Test Coverage:**
   - The project has `spring-boot-starter-test` and `spring-security-test` as dependencies but lacks a formal JUnit test suite. Establishing controller/service-level tests would improve reliability.
7. **API Rate Limiting:**
   - Implement rate limiting (e.g., Spring Cloud Gateway or Bucket4j) to protect public endpoints against abuse, especially the OTP, comment, and search APIs.
8. **Image Optimization Pipeline:**
   - Leverage Cloudinary's transformation capabilities or a CDN-level image optimization (WebP conversion, responsive sizing) to improve mobile load times.
9. **Consolidate Rich-Text Editors:**
   - The frontend currently bundles three separate rich-text editors (CKEditor, TinyMCE, Quill). Consider standardizing on one to reduce bundle size (~300KB+ savings).
