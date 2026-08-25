# BEFA Press — Project Analysis & How to Run

## 📖 What is BEFA Press?

**BEFA Press** (_Breaking Ethiopian Facts & Articles_) is a full-stack Ethiopian digital news and intellectual opinion platform. It consists of **three applications**:

| Component | Tech Stack | Port |
|-----------|-----------|------|
| **Backend** | Java 17 · Spring Boot 3.4 · MySQL 8 | `9090` |
| **Frontend** | React 18 · Vite 5 · TailwindCSS 3 | `3000` (dev: `5173`) |
| **Mobile** | React Native · Expo 54 · NativeWind | `8081` |

---

## 🏗️ Architecture Overview

```mermaid
graph LR
    subgraph Client
        A["React Frontend<br/>(Vite + TailwindCSS)"]
        B["Mobile App<br/>(Expo + React Native)"]
    end

    subgraph Server
        C["Spring Boot API<br/>Port 9090"]
        D["MySQL 8.0<br/>Port 3306"]
    end

    A -- "/api proxy" --> C
    B -- "HTTP / Axios" --> C
    C -- "JPA / Hibernate" --> D
```

---

## 📂 Project Structure

```
BEFA Press/
├── backend/                     # Spring Boot REST API
│   ├── src/main/java/com/befapress/
│   │   ├── config/              # CORS, Security, WebSocket, Swagger configs
│   │   ├── controller/          # REST endpoints
│   │   ├── dto/                 # Request/Response DTOs
│   │   ├── entity/              # JPA entities (News, User, Opinion, etc.)
│   │   ├── exception/           # Global exception handlers
│   │   ├── repository/          # Spring Data JPA repositories
│   │   ├── scheduler/           # Scheduled tasks
│   │   ├── security/            # JWT authentication & authorization
│   │   ├── service/             # Business logic layer
│   │   └── util/                # Utility classes
│   ├── application.yml          # Spring Boot configuration
│   ├── pom.xml                  # Maven dependencies
│   ├── Dockerfile               # Production Docker image
│   └── Dockerfile.dev           # Dev Docker image (hot reload)
│
├── frontend/                    # React SPA
│   ├── src/
│   │   ├── api/                 # Axios API clients
│   │   ├── components/          # Reusable React components
│   │   ├── pages/               # Page-level components
│   │   ├── context/             # React context providers
│   │   ├── hooks/               # Custom hooks
│   │   ├── i18n/                # Internationalization
│   │   ├── services/            # Service layer
│   │   ├── styles/              # CSS / Tailwind styles
│   │   └── utils/               # Helper utilities
│   ├── vite.config.js           # Vite dev server + API proxy
│   ├── package.json             # NPM dependencies
│   └── nginx.conf               # Production Nginx reverse proxy
│
├── mobile/                      # Expo React Native app
│   ├── app/                     # Expo Router file-based routes
│   │   ├── (tabs)/              # Tab navigation screens
│   │   ├── news/                # News detail screens
│   │   ├── opinion/             # Opinion screens
│   │   └── category/            # Category screens
│   ├── components/              # Shared mobile components
│   ├── lib/                     # API clients, auth, storage
│   └── app.json                 # Expo configuration
│
├── docker-compose.yml           # Production: MySQL + Backend + Frontend
├── docker-compose.dev.yml       # Development: with hot reload & debug port
├── init-scripts/01-dump.sql     # Database seed data (~792 KB)
├── database_backup/             # Full DB backup (Jan 2026)
├── docs/                        # Documentation
└── scripts/                     # Helper scripts (bat, ps1, js)
```

---

## 🔑 Key Features

### Backend
- **JWT Authentication** with access + refresh tokens (24h / 7d expiry)
- **Role-based access**: Guest → Intellectual → Editor → Admin → Super Admin
- **Email OTP** via Gmail SMTP for registration verification
- **News CRUD** with category management, breaking news, trending articles
- **Opinion workflow** — intellectuals submit, editors review/approve
- **Comment moderation** with guest commenting support
- **File uploads** to local storage or Cloudinary
- **PDF/Word export** (iText 7 + Apache POI)
- **Real-time analytics** via WebSocket (STOMP)
- **Swagger/OpenAPI** documentation
- **Telebirr payment integration** (Ethiopian mobile payments)

### Frontend
- **React 18** SPA with **React Router v6**
- **Rich text editing** (CKEditor, TinyMCE, React Quill)
- **i18n** support (i18next)
- **Charts/Analytics** (Recharts)
- **Face detection** (face-api.js)
- **Image cropping** (react-easy-crop)
- **Social sharing** (react-share)

### Mobile
- **Expo SDK 54** with **Expo Router** (file-based routing)
- **NativeWind** (TailwindCSS for React Native)
- **Push Notifications** (expo-notifications)
- **Offline support** (AsyncStorage)
- Tab-based navigation: Home, News, Opinions, Bookmarks, Search

---

## 🚀 How to Run the Project

You have **3 ways** to run this project. Pick the one that fits your setup:

---

### Option A: Run Locally (No Docker)

#### Prerequisites

| Tool | Version | Verify Command |
|------|---------|----------------|
| Java JDK | 17+ | `java -version` |
| Maven | 3.8+ | `mvn -v` |
| Node.js | 18+ | `node -v` |
| MySQL Server | 8.0 | `mysql --version` |

#### Step 1 — Database Setup

```powershell
# Start MySQL and create the database
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS befa_press CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# (Optional) Import seed data
mysql -u root -p befa_press < "e:\Program\BEFA Press\init-scripts\01-dump.sql"
```

> [!IMPORTANT]
> The default DB password in [application.yml](file:///e:/Program/BEFA Press/backend/application.yml) is `Ermi12345`. Update it to match your local MySQL root password, or set the `DB_PASSWORD` environment variable.

#### Step 2 — Set Environment Variables

```powershell
# Required: JWT signing secret
$env:JWT_SECRET = "5r4E2qT4h5y6w7u8i9o0p1q2s3t4u5v6w7x8y9z0a1b="

# Optional: Override DB password if different from default
$env:DB_PASSWORD = "your_mysql_root_password"
```

#### Step 3 — Start the Backend

```powershell
cd "e:\Program\BEFA Press\backend"

# Option A: Run with Maven (recommended for development)
mvn spring-boot:run

# Option B: Build JAR and run
mvn clean package -DskipTests
java -jar target/befa-press-backend-1.0.0.jar
```

✅ **Success**: You'll see `Started BefaPressApplication in ... seconds`
- API: `http://localhost:9090`
- Swagger UI: `http://localhost:9090/swagger-ui.html`

#### Step 4 — Start the Frontend

Open a **new terminal**:

```powershell
cd "e:\Program\BEFA Press\frontend"

# Install dependencies (first time only)
npm install

# Start dev server
npm run dev
```

✅ **Success**: Opens at `http://localhost:3000` (Vite auto-proxies `/api` → backend on port 9090)

#### Step 5 — Start the Mobile App (Optional)

Open **another new terminal**:

```powershell
cd "e:\Program\BEFA Press\mobile"

# Install dependencies (first time only)
npm install

# Start Expo
npx expo start --web -c
```

✅ **Success**: Expo dev tools open; scan QR code with Expo Go or press `w` for web

---

### Option B: One-Click Script (Windows)

The project includes a batch script that launches both backend and frontend:

```powershell
cd "e:\Program\BEFA Press\scripts"
.\start_app.bat
```

> [!NOTE]
> This script assumes `JAVA_HOME` is at `C:\Program Files\Java\jdk-17` and Maven is at `C:\Users\Ermiyas\maven\apache-maven-3.9.6`. Edit [start_app.bat](file:///e:/Program/BEFA Press/scripts/start_app.bat) if your paths differ.

---

### Option C: Docker Compose (Recommended for Full Stack)

#### Prerequisites
- Docker Desktop installed and running

#### Production Mode

```powershell
cd "e:\Program\BEFA Press"
docker-compose up --build
```

| Service | Container | Access |
|---------|-----------|--------|
| MySQL | `befa-press-db` | `localhost:3307` |
| Backend | `befa-press-backend` | `localhost:9090` |
| Frontend | `befa-press-frontend` | `localhost:3000` |

#### Development Mode (Hot Reload)

```powershell
cd "e:\Program\BEFA Press"
docker-compose -f docker-compose.dev.yml up --build
```

Extra features in dev mode:
- **Backend debug port**: `5005` (attach remote debugger)
- **Frontend HMR**: Source code changes reflect instantly
- **Maven cache**: Persistent across rebuilds

Or use the dev script:
```powershell
cd "e:\Program\BEFA Press\scripts"
.\start_dev.bat
```

#### Stopping Docker

```powershell
# Stop and remove containers
docker-compose down

# Stop and remove containers + volumes (resets database!)
docker-compose down -v
```

---

## 🗄️ Database Information

| Detail | Value |
|--------|-------|
| Engine | MySQL 8.0 |
| Database name | `befa_press` |
| Default user | `root` |
| Default password (local) | `Ermi12345` |
| Default password (Docker) | `root` |
| Docker port | `3307` → `3306` |
| DDL strategy | `hibernate.ddl-auto: update` (auto-creates/migrates tables) |
| Seed data | [01-dump.sql](file:///e:/Program/BEFA Press/init-scripts/01-dump.sql) (~792 KB) |
| Backup | [befa_press_backup_2026-01-28.sql](file:///e:/Program/BEFA Press/database_backup/befa_press_backup_2026-01-28.sql) (~1 MB) |

Tables include: `activity_logs`, `news`, `users`, `opinions`, `comments`, `categories`, `advertisements`, and more.

---

## 🔌 Port Summary

| Service | Local Dev | Docker |
|---------|-----------|--------|
| Backend API | `9090` | `9090` |
| Frontend | `3000` (Vite: `5173`) | `3000` |
| Mobile (Expo) | `8081` | N/A |
| MySQL | `3306` | `3307` → `3306` |
| Debug (Java) | — | `5005` |

---

## ⚠️ Common Issues & Fixes

| Issue | Fix |
|-------|-----|
| `JWT_SECRET` not set | Set env variable: `$env:JWT_SECRET = "your-secret-key"` |
| MySQL connection refused | Ensure MySQL is running and password matches `application.yml` |
| Port 9090 already in use | Kill the process: `netstat -ano \| findstr :9090` then `taskkill /PID <pid> /F` |
| Frontend can't reach backend | Ensure backend is running on 9090; check browser console for CORS errors |
| `-parameters` compiler error | Already fixed in [pom.xml](file:///e:/Program/BEFA Press/backend/pom.xml) via `maven-compiler-plugin` |
| Docker MySQL port conflict | Uses `3307` externally to avoid conflict with local MySQL on `3306` |

---

## 📚 Documentation

- [System Architecture](file:///e:/Program/BEFA Press/docs/01_System_Architecture.md)
- [API Reference](file:///e:/Program/BEFA Press/docs/02_API_Reference.md)
- [Development Walkthrough](file:///e:/Program/BEFA Press/docs/03_Development_Walkthrough.md)
- [Testing Report](file:///e:/Program/BEFA Press/docs/04_Testing_Report.md)
- [Full Documentation](file:///e:/Program/BEFA Press/docs/BEFA_Press_Documentation.md)
- [Deployment Guide](file:///e:/Program/BEFA Press/docs/DEPLOYMENT.md)
- [Docker Setup](file:///e:/Program/BEFA Press/docs/README_DOCKER.md)
