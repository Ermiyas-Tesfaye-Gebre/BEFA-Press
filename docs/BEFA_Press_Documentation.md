# BEFA Press - Complete Documentation

> **Breaking Ethiopian Facts & Articles**  
> A comprehensive news and opinion platform for Ethiopia

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Technology Stack](#2-technology-stack)
3. [System Architecture](#3-system-architecture)
4. [Database Schema](#4-database-schema)
5. [API Reference](#5-api-reference)
6. [Developer Guide](#6-developer-guide)
7. [Testing & Verification](#7-testing--verification)
8. [Feature Implementation Plans](#8-feature-implementation-plans)
9. [Development Progress](#9-development-progress)

---

# 1. System Overview

BEFA Press is a full-stack web application for publishing and managing Ethiopian news and opinion content. It features:

- **Public Portal**: News browsing, opinion reading, commenting, social sharing
- **Admin Dashboard**: Content management, user administration, analytics
- **Intellectual Portal**: Opinion submission for verified writers
- **Real-time Analytics**: Traffic tracking, engagement metrics, geographic data

---

# 2. Technology Stack

| Layer         | Technology                  | Version    |
| ------------- | --------------------------- | ---------- |
| **Frontend**  | React + Vite                | 18.x / 5.x |
| **Styling**   | Tailwind CSS                | 3.x        |
| **State**     | React Context + Hooks       | -          |
| **Routing**   | React Router DOM            | 6.x        |
| **Charts**    | Recharts                    | 2.x        |
| **Backend**   | Spring Boot                 | 3.4.1      |
| **Security**  | Spring Security + JWT       | 0.12.3     |
| **Database**  | MySQL                       | 8.x        |
| **ORM**       | Spring Data JPA / Hibernate | -          |
| **API Docs**  | Springdoc OpenAPI (Swagger) | 2.3.0      |
| **WebSocket** | Spring WebSocket (STOMP)    | -          |
| **Build**     | Maven / npm                 | -          |

---

# 3. System Architecture

## 3.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENT LAYER                            │
│  ┌─────────────────┐  ┌─────────────────┐                   │
│  │   Web Browser   │  │  Mobile (PWA)   │                   │
│  └────────┬────────┘  └────────┬────────┘                   │
└───────────┼────────────────────┼────────────────────────────┘
            │                    │
            ▼                    ▼
┌─────────────────────────────────────────────────────────────┐
│                   FRONTEND (React + Vite)                   │
│  ┌──────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │ App.jsx  │  │ Pages (26+)  │  │ Components   │           │
│  │ (Router) │  │              │  │    (24+)     │           │
│  └────┬─────┘  └──────────────┘  └──────────────┘           │
│       │                                                      │
│  ┌────▼─────────────────────────────────────────────────┐   │
│  │              API Layer (13 modules)                  │   │
│  │  axios.js | authApi | newsApi | dashboardApi | ...   │   │
│  └────────────────────────┬─────────────────────────────┘   │
└───────────────────────────┼─────────────────────────────────┘
                            │ HTTP/REST
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                BACKEND (Spring Boot 3.4)                    │
│  ┌───────────────────────────────────────────────────────┐  │
│  │              REST Controllers (26)                    │  │
│  │  Auth | News | Admin | Analytics | Dashboard | ...    │  │
│  └──────────────────────┬────────────────────────────────┘  │
│                         │                                    │
│  ┌──────────────────────▼────────────────────────────────┐  │
│  │              Business Services (19)                   │  │
│  │  NewsService | UserService | AnalyticsService | ...   │  │
│  └──────────────────────┬────────────────────────────────┘  │
│                         │                                    │
│  ┌──────────────────────▼────────────────────────────────┐  │
│  │            JPA Repositories (18)                      │  │
│  └──────────────────────┬────────────────────────────────┘  │
└─────────────────────────┼───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                      DATA LAYER                             │
│  ┌──────────────────┐  ┌──────────────────┐                 │
│  │  MySQL Database  │  │  File Storage    │                 │
│  │   (19 Tables)    │  │   (Uploads)      │                 │
│  └──────────────────┘  └──────────────────┘                 │
└─────────────────────────────────────────────────────────────┘
```

## 3.2 Backend Package Structure

```
com.befapress/
├── BefaPressApplication.java    # Main entry point
├── config/                      # Configuration classes (6 files)
│   ├── DataSeeder.java          # Initial data population
│   ├── SecurityConfig.java      # JWT & CORS setup
│   └── WebSocketConfig.java     # Real-time analytics
├── controller/                  # REST API endpoints (26 files)
├── dto/                         # Data Transfer Objects (48 files)
├── entity/                      # JPA Entities (19 files)
├── exception/                   # Custom exceptions (3 files)
├── repository/                  # Spring Data repositories (18 files)
├── scheduler/                   # Background jobs (1 file)
├── security/                    # JWT utilities (3 files)
├── service/                     # Business logic (19 files)
└── util/                        # Helper utilities
```

## 3.3 Frontend Structure

```
frontend/src/
├── App.jsx                 # Main router component
├── main.jsx                # React entry point
├── api/                    # API client modules (13 files)
│   ├── axios.js            # Axios instance with interceptors
│   ├── authApi.js          # Authentication endpoints
│   ├── newsApi.js          # News endpoints
│   └── dashboardApi.js     # Dashboard stats + notifications
├── components/             # Reusable UI components (24 files)
│   ├── common/             # Layout, Header, Footer, AdminLayout
│   ├── auth/               # ProtectedRoute, LoginForm
│   ├── news/               # ArticleCard, ArticleGrid
│   └── admin/AnalyticsCharts/  # TrafficChart, DeviceDonut
├── context/                # React Context providers
│   └── AuthContext.jsx     # User authentication state
├── hooks/                  # Custom React hooks
│   └── useLiveAnalytics.js # WebSocket client
├── pages/                  # Route-level components (26+ files)
│   ├── Home.jsx
│   ├── NewsPage.jsx
│   ├── admin/              # Admin dashboard pages (10 files)
│   └── intellectual/       # Opinion author pages (3 files)
├── i18n/                   # Internationalization (Amharic/English)
└── styles/                 # Global CSS
```

## 3.4 Core Entities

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

---

# 4. Database Schema

## 4.1 Entity Relationships

```
USER ─────┬──── writes ──── NEWS
          │                   │
          │                   ├── belongs_to ── CATEGORY
          │                   │
          │                   └── has ───────── COMMENT ── reported_as ── COMMENT_REPORT
          │
          ├──── writes ──── OPINION
          │
          └──── has ─────── ROLE

PAGE_HIT ──── tracks ──── NEWS / OPINION
NOTIFICATION ── for_admin ── USER
```

## 4.2 Key Tables

| Table           | Columns                                                       |
| --------------- | ------------------------------------------------------------- |
| `users`         | user_id, email, password_hash, full_name, status, role_id     |
| `news`          | news_id, title, slug, content, status, author_id, category_id |
| `opinions`      | opinion_id, title, slug, content, status, author_id           |
| `comments`      | comment_id, content, user_id, news_id, status                 |
| `page_hits`     | hit_id, entity_type, entity_id, session_id, device, country   |
| `notifications` | id, message, type, is_read, created_at                        |

---

# 5. API Reference

## 5.1 Base URL & Conventions

- **Base URL**: `http://localhost:8080/api/v1`
- **Format**: JSON
- **Auth**: Bearer token in `Authorization` header
- **Pagination**: `?page=0&size=10`

## 5.2 Authentication Endpoints

| Method | Endpoint                | Description                    |
| ------ | ----------------------- | ------------------------------ |
| `POST` | `/auth/login`           | Authenticate user, returns JWT |
| `POST` | `/auth/register`        | Create new account             |
| `POST` | `/auth/forgot-password` | Request password reset         |
| `POST` | `/auth/reset-password`  | Complete password reset        |
| `POST` | `/auth/verify-otp`      | Verify OTP code                |

## 5.3 News Endpoints

| Method | Endpoint         | Description                     |
| ------ | ---------------- | ------------------------------- |
| `GET`  | `/news`          | List published news (paginated) |
| `GET`  | `/news/:slug`    | Get article by slug             |
| `GET`  | `/news/featured` | Get featured articles           |
| `GET`  | `/news/trending` | Get trending articles           |

## 5.4 Admin Dashboard Endpoints

| Method | Endpoint                            | Description             |
| ------ | ----------------------------------- | ----------------------- |
| `GET`  | `/admin/dashboard/stats`            | Dashboard metrics       |
| `GET`  | `/admin/dashboard/activity`         | Recent activity feed    |
| `GET`  | `/admin/notifications`              | Fetch all notifications |
| `GET`  | `/admin/notifications/unread-count` | Get unread count        |
| `PUT`  | `/admin/notifications/:id/read`     | Mark as read            |
| `PUT`  | `/admin/notifications/read-all`     | Mark all read           |

## 5.5 Analytics Endpoints (31 total)

| Category       | Sample Endpoints                                        |
| -------------- | ------------------------------------------------------- |
| **Overview**   | `/analytics/overview`, `/analytics/users/growth`        |
| **Traffic**    | `/analytics/traffic/daily`, `/analytics/traffic/hourly` |
| **Devices**    | `/analytics/devices`, `/analytics/referrers`            |
| **Geographic** | `/analytics/geo`, `/analytics/languages`                |
| **Content**    | `/analytics/top-articles`, `/analytics/top-authors`     |
| **Tracking**   | `/analytics/track` (public), `/analytics/track/scroll`  |

## 5.6 Swagger UI

Access interactive API documentation at:

- **URL**: http://localhost:8080/swagger-ui.html
- **OpenAPI JSON**: http://localhost:8080/v3/api-docs

### Using Swagger

1. Login via `POST /api/v1/auth/login`
2. Copy the `accessToken` from response
3. Click "Authorize" button in Swagger UI
4. Enter: `Bearer YOUR_TOKEN`
5. Test any endpoint interactively

---

# 6. Developer Guide

## 6.1 Prerequisites

- Java 17+
- Node.js 18+
- MySQL 8.x
- Maven 3.8+

## 6.2 Running the Backend

```bash
cd backend
mvn spring-boot:run
```

Backend starts at: http://localhost:8080

## 6.3 Running the Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend starts at: http://localhost:5173

## 6.4 Default Credentials

| Role         | Email                      | Password   |
| ------------ | -------------------------- | ---------- |
| Super Admin  | admin@befapress.com        | Admin@123  |
| Intellectual | intellectual@befapress.com | Writer@123 |

## 6.5 Environment Variables

| Variable                | Description             |
| ----------------------- | ----------------------- |
| `SPRING_DATASOURCE_URL` | MySQL connection string |
| `JWT_SECRET`            | Token signing key       |
| `MAIL_HOST`             | SMTP server for emails  |
| `CORS_ALLOWED_ORIGINS`  | Frontend URL whitelist  |

---

# 7. Testing & Verification

## 7.1 API Performance Report

**Date**: 2026-01-12  
**Scope**: 31 API Endpoints

### Security Verification ✅

| Endpoint Type   | Expected Status | Actual Status | Result           |
| --------------- | --------------- | ------------- | ---------------- |
| Public Tracking | 200 OK          | 200 OK        | ✅ PASS          |
| Admin Dashboard | 403 Forbidden   | 403 Forbidden | ✅ PASS (Secure) |
| Metrics Data    | 403 Forbidden   | 403 Forbidden | ✅ PASS (Secure) |

### Performance Metrics

| Operation      | Endpoint           | Latency | Rating       |
| -------------- | ------------------ | ------- | ------------ |
| Write (Public) | `/analytics/track` | 22ms    | 🚀 Excellent |
| Security Check | `/analytics/*`     | 20-63ms | ⚡ Fast      |

## 7.2 Dashboard Verification

- **Pending News**: 1 ✅
- **Flagged Comments**: 1 ✅
- **Recent Activity**: 3 items ✅
- **Traffic Chart**: Populated with 24h data ✅

---

# 8. Feature Implementation Plans

## 8.1 Subscription System

### Components Needed

1. `SubscriptionPlanCard.jsx` - Plan display with pricing
2. `PaymentIntegration` - Telebirr/CBE integration
3. `SubscriptionService.java` - Backend logic

### Plans

| Plan       | Price     | Features                   |
| ---------- | --------- | -------------------------- |
| Free       | ETB 0     | Basic access, ads          |
| Premium    | ETB 99/mo | Ad-free, exclusive content |
| Enterprise | Custom    | API access, analytics      |

## 8.2 Opinion System

### Workflow

1. Intellectual submits opinion (DRAFT → PENDING)
2. Editor reviews and approves (PENDING → APPROVED)
3. Published to public site

### Components

- `OpinionEditor.jsx` - Rich text editor
- `OpinionList.jsx` - Author's submissions
- `OpinionModeration.jsx` - Admin review queue

## 8.3 Comments System

### Features

- Nested replies (2 levels)
- Upvote/Downvote
- Report flagging
- AI moderation integration

---

# 9. Development Progress

## ✅ Completed Phases

### Phase 1: Backend API

- [x] Core entities (User, News, Opinion, Comment)
- [x] Dashboard statistics endpoint
- [x] Activity logging system
- [x] Analytics tracking (31 endpoints)

### Phase 2: Frontend Integration

- [x] API client modules
- [x] Dashboard with live data
- [x] Traffic charts (Recharts)
- [x] Error handling & loading states

### Phase 3: UI Redesign

- [x] Modern SaaS aesthetic
- [x] Glassmorphism effects
- [x] Premium stats cards
- [x] Enhanced activity feed

### Phase 4: Notifications

- [x] Persistent notification entity
- [x] Real-time polling (30s)
- [x] Mark as read functionality
- [x] Notification history page

### Phase 5: Documentation

- [x] System Architecture
- [x] API Reference
- [x] Developer Guide
- [x] Consolidated documentation

---

## Appendix: File Locations

| Document      | Location                                      |
| ------------- | --------------------------------------------- |
| This Document | `backend/../docs/BEFA_Press_Documentation.md` |
| Swagger UI    | http://localhost:8080/swagger-ui.html         |
| Frontend      | http://localhost:5173                         |
| Admin Panel   | http://localhost:5173/admin                   |

---

_Last Updated: January 15, 2026_
