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

## 6. Recommendations & Roadmap for Future Evolution

1. **Full-Text Search Engine Integration:**
   - As article volume scales, consider introducing **Elasticsearch** or **MeiliSearch** alongside MySQL fulltext indexes to support fuzzy search in both Ge'ez (Amharic) script and English.
2. **Distributed Caching with Redis:**
   - Hot news articles and trending statistics can benefit from a Redis caching layer (`@Cacheable`) with cache-eviction policies on article publication.
3. **Mobile Biometric Authentication:**
   - Extend the facial recognition / biometric onboarding flow to the React Native app using `expo-camera` or `react-native-vision-camera`.
4. **Automated CI/CD Workflows:**
   - Establish GitHub Actions pipelines to run JUnit integration tests, linting (`eslint`), and automated container builds upon pull requests.
