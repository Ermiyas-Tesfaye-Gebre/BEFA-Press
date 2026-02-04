# BEFA Press - Breaking Ethiopian Facts & Articles

A professional Ethiopian digital news and intellectual opinion platform built with Spring Boot and React.js.

## 🏗️ Project Structure

```
BEFA Press/
├── backend/                    # Spring Boot Backend
│   ├── src/main/java/com/befapress/
│   │   ├── config/            # Configuration classes
│   │   ├── controller/        # REST Controllers
│   │   ├── dto/               # Data Transfer Objects
│   │   ├── entity/            # JPA Entities
│   │   ├── repository/        # Data Repositories
│   │   ├── service/           # Business Logic
│   │   ├── security/          # JWT & Auth
│   │   └── exception/         # Exception Handling
│   └── src/main/resources/    # Application configs
│
├── frontend/                   # React.js Frontend
│   ├── src/
│   │   ├── api/               # API clients
│   │   ├── components/        # React components
│   │   ├── pages/             # Page components
│   │   ├── context/           # React contexts
│   │   └── styles/            # CSS/Tailwind styles
│   └── public/                # Static assets
│
└── docs/                       # Documentation
    ├── database/              # SQL schemas
    └── api/                   # API documentation
```

## 🚀 Quick Start

### Prerequisites

- **Java 17+** (for backend)
- **Node.js 18+** (for frontend)
- **MySQL 8.x** (database)
- **Maven 3.8+** (for building backend)

### Backend Setup

1. **Configure Database**

   ```bash
   # Create MySQL database
   mysql -u root -p -e "CREATE DATABASE befa_press CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

   # Run the schema
   mysql -u root -p befa_press < docs/database/schema.sql
   ```

2. **Configure Environment**

   ```bash
   cd backend
   # Edit src/main/resources/application.yml with your DB credentials
   ```

3. **Run Backend**
   ```bash
   mvn spring-boot:run
   ```
   Backend will start at `http://localhost:8080`

### Frontend Setup

1. **Install Dependencies**

   ```bash
   cd frontend
   npm install
   ```

2. **Run Development Server**
   ```bash
   npm run dev
   ```
   Frontend will start at `http://localhost:3000`

## 🔧 Configuration

### Backend (application.yml)

| Property                     | Description          | Default                                  |
| ---------------------------- | -------------------- | ---------------------------------------- |
| `spring.datasource.url`      | MySQL connection URL | `jdbc:mysql://localhost:3306/befa_press` |
| `spring.datasource.username` | Database username    | `root`                                   |
| `spring.datasource.password` | Database password    | `password`                               |
| `jwt.secret`                 | JWT signing secret   | (change in production!)                  |
| `jwt.expiration`             | Token expiry (ms)    | `86400000` (24h)                         |

### Frontend (vite.config.js)

The frontend proxies API requests to the backend at `http://localhost:8080`.

## 📚 API Documentation

Once the backend is running, access Swagger UI at:

- `http://localhost:8080/api/v1/swagger-ui.html`

Or view the OpenAPI spec at:

- `docs/api/openapi.yaml`

## 👥 User Roles

| Role             | Permissions                                |
| ---------------- | ------------------------------------------ |
| **Guest**        | Read news, comment (with captcha)          |
| **Intellectual** | Write/edit opinions, engage in discussions |
| **Editor**       | Moderate comments, review submissions      |
| **Admin**        | Full system access                         |
| **Super Admin**  | System configuration                       |

## 🎨 Features

### Public Features

- ✅ News browsing by category
- ✅ SEO-friendly URLs
- ✅ Breaking news ticker
- ✅ Trending articles
- ✅ Social sharing
- ✅ PDF/Word export
- ✅ Guest commenting

### Admin Features

- ✅ News management (CRUD)
- ✅ Opinion approval workflow
- ✅ Comment moderation
- ✅ User management
- ✅ Advertisement management
- ✅ Analytics dashboard
- ✅ Site settings

## 🛠️ Development

### Building for Production

**Backend:**

```bash
cd backend
mvn clean package -DskipTests
# JAR will be in target/befa-press-backend-1.0.0.jar
```

**Frontend:**

```bash
cd frontend
npm run build
# Static files will be in dist/
```

### Running Tests

```bash
# Backend tests
cd backend && mvn test

# Frontend tests
cd frontend && npm test
```

## 🐳 Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up --build
```

## 📄 License

Proprietary - BEFA Press © 2025

## 📞 Contact

- Email: contact@befapress.com
- Website: https://befapress.com
