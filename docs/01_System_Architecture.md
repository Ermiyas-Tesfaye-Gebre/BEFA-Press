# BEFA Press - System Architecture

> **Breaking Ethiopian Facts & Articles** - A comprehensive news and opinion platform

---

## 1. High-Level Overview

```mermaid
graph TB
    subgraph Client["Client Layer"]
        Browser["Web Browser"]
        Mobile["Mobile (PWA)"]
    end

    subgraph Frontend["Frontend - React + Vite"]
        App["App.jsx (Router)"]
        Pages["Pages (26+)"]
        Components["Components (24+)"]
        API["API Layer (13 modules)"]
    end

    subgraph Backend["Backend - Spring Boot 3.4"]
        Controllers["REST Controllers (26)"]
        Services["Business Services (19)"]
        Security["Spring Security + JWT"]
        Repositories["JPA Repositories (18)"]
    end

    subgraph Data["Data Layer"]
        MySQL[(MySQL Database)]
        FileStorage["File Storage (Uploads)"]
    end

    Browser --> App
    Mobile --> App
    App --> Pages
    Pages --> Components
    Pages --> API
    API -->|HTTP/REST| Controllers
    Controllers --> Services
    Services --> Repositories
    Repositories --> MySQL
    Controllers --> FileStorage
```

---

## 2. Technology Stack

| Layer        | Technology                  | Version    |
| ------------ | --------------------------- | ---------- |
| **Frontend** | React + Vite                | 18.x / 5.x |
| **Styling**  | Tailwind CSS                | 3.x        |
| **State**    | React Context + Hooks       | -          |
| **Routing**  | React Router DOM            | 6.x        |
| **Backend**  | Spring Boot                 | 3.4.1      |
| **Security** | Spring Security + JWT       | 0.12.3     |
| **Database** | MySQL                       | 8.x        |
| **ORM**      | Spring Data JPA / Hibernate | -          |
| **API Docs** | Springdoc OpenAPI (Swagger) | 2.3.0      |
| **Build**    | Maven / npm                 | -          |

---

## 3. Backend Architecture

### 3.1 Package Structure

```
com.befapress/
├── BefaPressApplication.java    # Main entry point
├── config/                      # Configuration classes
│   ├── DataSeeder.java          # Initial data population
│   ├── SecurityConfig.java      # JWT & CORS setup
│   └── WebSocketConfig.java     # Real-time analytics
├── controller/                  # REST API endpoints (26 files)
├── dto/                         # Data Transfer Objects (48 files)
├── entity/                      # JPA Entities (19 files)
├── exception/                   # Custom exceptions
├── repository/                  # Spring Data repositories (18 files)
├── scheduler/                   # Background jobs
├── security/                    # JWT utilities
├── service/                     # Business logic (19 files)
└── util/                        # Helper utilities
```

### 3.2 Core Entities

| Entity          | Description         | Key Fields                             |
| --------------- | ------------------- | -------------------------------------- |
| `User`          | User accounts       | email, role, status, isVerified        |
| `Role`          | Authorization roles | name (ROLE_USER, ROLE_ADMIN, etc.)     |
| `News`          | News articles       | title, slug, content, status, author   |
| `Opinion`       | Opinion pieces      | title, content, author, status         |
| `Category`      | Content categories  | name, slug, displayOrder               |
| `Comment`       | User comments       | content, user, news, status            |
| `CommentReport` | Flagged comments    | reason, status, reporterEmail          |
| `Advertisement` | Ad campaigns        | title, imageUrl, adStatus, placement   |
| `PageHit`       | Analytics tracking  | entityType, sessionId, device, country |
| `ActivityLog`   | System events       | type, message, actor                   |
| `Notification`  | Admin alerts        | message, type, isRead                  |
| `Subscription`  | Newsletter/Premium  | email, status, plan                    |

### 3.3 Key Controllers

| Controller               | Base Path                     | Purpose                         |
| ------------------------ | ----------------------------- | ------------------------------- |
| `AuthController`         | `/api/v1/auth`                | Login, Register, Password Reset |
| `NewsController`         | `/api/v1/news`                | Public news CRUD                |
| `AdminNewsController`    | `/api/v1/admin/news`          | Admin news management           |
| `OpinionController`      | `/api/v1/opinions`            | Public opinions                 |
| `DashboardController`    | `/api/v1/admin/dashboard`     | Admin stats & activity          |
| `AnalyticsController`    | `/api/v1/admin/analytics`     | Traffic & engagement data       |
| `NotificationController` | `/api/v1/admin/notifications` | Alert system                    |
| `CommentController`      | `/api/v1/comments`            | Comment CRUD & moderation       |
| `UserAdminController`    | `/api/v1/admin/users`         | User management                 |

---

## 4. Frontend Architecture

### 4.1 Directory Structure

```
frontend/src/
├── App.jsx                 # Main router component
├── main.jsx                # React entry point
├── api/                    # API client modules (13 files)
│   ├── axios.js            # Axios instance with interceptors
│   ├── authApi.js          # Authentication endpoints
│   ├── newsApi.js          # News endpoints
│   ├── dashboardApi.js     # Dashboard stats + notifications
│   └── ...
├── components/             # Reusable UI components (24 files)
│   ├── common/             # Layout, Header, Footer, AdminLayout
│   ├── auth/               # ProtectedRoute, LoginForm
│   ├── news/               # ArticleCard, ArticleGrid
│   └── charts/             # TrafficChart, DeviceDonut
├── context/                # React Context providers
│   └── AuthContext.jsx     # User authentication state
├── pages/                  # Route-level components (26+ files)
│   ├── Home.jsx
│   ├── NewsPage.jsx
│   ├── admin/              # Admin dashboard pages (10 files)
│   └── intellectual/       # Opinion author pages (3 files)
├── i18n/                   # Internationalization (Amharic/English)
└── styles/                 # Global CSS
```

### 4.2 Key Pages

| Page             | Route                  | Description                     |
| ---------------- | ---------------------- | ------------------------------- |
| `Home`           | `/`                    | Landing page with featured news |
| `NewsPage`       | `/news`                | News listing with filters       |
| `NewsDetail`     | `/news/:slug`          | Single article view             |
| `OpinionPage`    | `/opinions`            | Opinion articles                |
| `Login`          | `/login`               | User authentication             |
| `Register`       | `/register`            | Account creation                |
| `Dashboard`      | `/admin`               | Admin overview + stats          |
| `Analytics`      | `/admin/analytics`     | Traffic & engagement            |
| `NewsManagement` | `/admin/news`          | CRUD for news                   |
| `Notifications`  | `/admin/notifications` | Alert history                   |

### 4.3 State Management

```mermaid
graph LR
    AuthContext["AuthContext"] --> User["Current User"]
    AuthContext --> Token["JWT Token"]
    AuthContext --> Login["login()"]
    AuthContext --> Logout["logout()"]

    LocalState["useState Hooks"] --> PageData["Page-specific Data"]
    LocalState --> Loading["Loading States"]
    LocalState --> Errors["Error Handling"]
```

---

## 5. Database Schema (ERD)

```mermaid
erDiagram
    USER ||--o{ NEWS : writes
    USER ||--o{ OPINION : writes
    USER ||--o{ COMMENT : posts
    USER }|--|| ROLE : has

    NEWS ||--o{ COMMENT : has
    NEWS }|--|| CATEGORY : belongs_to
    NEWS ||--o{ PAGE_HIT : tracks

    OPINION ||--o{ PAGE_HIT : tracks

    COMMENT ||--o{ COMMENT_REPORT : reported_as

    NOTIFICATION }|--|| USER : for_admin

    USER {
        bigint user_id PK
        string email UK
        string password_hash
        string full_name
        string status
        boolean is_verified
        bigint role_id FK
    }

    NEWS {
        bigint news_id PK
        string title
        string slug UK
        text content
        string status
        bigint author_id FK
        bigint category_id FK
        datetime published_at
    }

    PAGE_HIT {
        bigint hit_id PK
        string entity_type
        bigint entity_id
        string session_id
        string device
        string country
        datetime created_at
    }
```

---

## 6. Authentication Flow

```mermaid
sequenceDiagram
    participant Browser
    participant Frontend
    participant AuthController
    participant JwtService
    participant UserRepository

    Browser->>Frontend: Enter credentials
    Frontend->>AuthController: POST /api/v1/auth/login
    AuthController->>UserRepository: findByEmail()
    UserRepository-->>AuthController: User entity
    AuthController->>JwtService: generateToken(user)
    JwtService-->>AuthController: JWT string
    AuthController-->>Frontend: { token, user }
    Frontend->>Browser: Store in localStorage

    Note over Browser,Frontend: Subsequent requests
    Frontend->>AuthController: GET /api/v1/admin/... + Bearer token
    AuthController->>JwtService: validateToken()
    JwtService-->>AuthController: Claims (userId, role)
    AuthController-->>Frontend: Protected data
```

### Role Hierarchy

| Role                | Permissions                           |
| ------------------- | ------------------------------------- |
| `ROLE_USER`         | Read public content, comment          |
| `ROLE_INTELLECTUAL` | Write opinions, manage own content    |
| `ROLE_EDITOR`       | Review pending content                |
| `ROLE_ADMIN`        | Full CMS access                       |
| `ROLE_SUPER_ADMIN`  | System configuration, user management |

---

## 7. API Design

### 7.1 Conventions

- **Base URL**: `http://localhost:8080/api/v1`
- **Format**: JSON
- **Auth**: Bearer token in `Authorization` header
- **Pagination**: `?page=0&size=10`
- **Errors**: Standard HTTP codes with `{ message, details }`

### 7.2 Key Endpoints

| Method | Endpoint                        | Description          |
| ------ | ------------------------------- | -------------------- |
| `POST` | `/auth/login`                   | Authenticate user    |
| `POST` | `/auth/register`                | Create account       |
| `GET`  | `/news`                         | List published news  |
| `GET`  | `/news/:slug`                   | Get article by slug  |
| `GET`  | `/admin/dashboard/stats`        | Dashboard metrics    |
| `GET`  | `/admin/dashboard/activity`     | Recent activity feed |
| `GET`  | `/admin/analytics/overview`     | Traffic overview     |
| `GET`  | `/admin/notifications`          | Fetch alerts         |
| `PUT`  | `/admin/notifications/read-all` | Mark all read        |

---

## 8. Key Features

### 8.1 Admin Dashboard

- **Real-time Stats**: Total news, users, ads, page views
- **Pending Actions**: Quick links to pending content
- **Live Activity**: Timeline of recent system events
- **Traffic Trends**: Hourly bar chart visualization

### 8.2 Analytics

- **Overview Metrics**: Unique sessions, avg. time on page, bounce rate
- **Device Breakdown**: Desktop/Mobile/Tablet distribution
- **Geographic Data**: Country-level traffic
- **Top Content**: Most viewed articles

### 8.3 Notification System

- **Persistent Alerts**: Stored in database (survives refresh)
- **Real-time Polling**: Updates every 30 seconds
- **Mark as Read**: Individual or bulk actions
- **History Page**: `/admin/notifications`

### 8.4 Content Management

- **News**: Full CRUD with status workflow (DRAFT → PENDING → PUBLISHED)
- **Opinions**: Intellectual users can submit, admins approve
- **Comments**: Moderation queue with flagging system
- **Categories**: Hierarchical content organization

---

## 9. Deployment Architecture

```mermaid
graph TB
    subgraph Production["Production Environment"]
        LB["Load Balancer / Nginx"]
        FE["Static Files (CDN)"]
        BE["Spring Boot JAR"]
        DB[(MySQL)]
        Redis["Redis (Session Cache)"]
    end

    User["End User"] --> LB
    LB --> FE
    LB --> BE
    BE --> DB
    BE --> Redis
```

### Environment Variables

| Variable                | Description             |
| ----------------------- | ----------------------- |
| `SPRING_DATASOURCE_URL` | MySQL connection string |
| `JWT_SECRET`            | Token signing key       |
| `MAIL_HOST`             | SMTP server for emails  |
| `CORS_ALLOWED_ORIGINS`  | Frontend URL whitelist  |

---

## 10. Future Considerations

- [ ] **Caching**: Redis for hot data (trending articles)
- [ ] **Search**: Elasticsearch for full-text search
- [ ] **CDN**: CloudFront/Cloudflare for static assets
- [ ] **Monitoring**: Prometheus + Grafana dashboards
- [ ] **CI/CD**: GitHub Actions for automated deployments
