# Swagger UI - API Documentation

## ✅ Swagger UI is Already Configured!

Your Spring Boot project already has Swagger UI fully set up and ready to use.

## 📍 Access Swagger UI

**URL:** http://localhost:8080/swagger-ui.html

Alternative URL: http://localhost:8080/swagger-ui/index.html

## 🔑 Authentication

Most endpoints require authentication. Here's how to test authenticated endpoints:

### Step 1: Get an Access Token

1. Navigate to **Auth Controller** section
2. Find `POST /api/v1/auth/login`
3. Click "Try it out"
4. Enter credentials:
   ```json
   {
     "email": "your-email@example.com",
     "password": "your-password"
   }
   ```
5. Click "Execute"
6. Copy the `accessToken` from the response

### Step 2: Authorize Swagger

1. Click the **"Authorize"** button (🔓 icon) at the top right
2. In the "Value" field, enter: `Bearer YOUR_ACCESS_TOKEN`
   - Example: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
3. Click "Authorize"
4. Click "Close"

Now you can test all authenticated endpoints!

## 📚 API Categories

Your API is organized into these sections:

### Public APIs

- **Auth** - Login, Register, Password Reset
- **News** - Get news articles
- **Opinions** - Get opinion articles
- **Categories** - Browse categories
- **Comments** - View comments
- **Export** - PDF/Word export
- **Share** - Social sharing
- **Newsletter** - Subscribe
- **Subscriptions** - Subscription plans

### Authenticated APIs

- **Intellectual - Opinions** - Create and manage opinions (requires INTELLECTUAL role)

### Admin APIs (requires ADMIN/SUPER_ADMIN role)

- **Admin - News** - Manage news articles
- **Admin - Opinions** - Moderate opinions
- **Admin - Comments** - Moderate comments
- **Admin - Categories** - Manage categories
- **Admin - Subscriptions** - Manage subscriptions

## 🧪 Testing Endpoints

### Example: Get All News

1. Go to **News Controller**
2. Find `GET /api/v1/news`
3. Click "Try it out"
4. Set parameters (optional):
   - `page`: 0
   - `size`: 10
   - `categorySlug`: politics
5. Click "Execute"
6. View the response

### Example: Create Opinion (Authenticated)

1. **Authorize first** (see Authentication section)
2. Go to **Intellectual - Opinions**
3. Find `POST /api/v1/intellectual/opinions`
4. Click "Try it out"
5. Enter request body:
   ```json
   {
     "title": "My Opinion Title",
     "slug": "my-opinion-title",
     "excerpt": "A brief summary",
     "content": "<p>Full content here</p>",
     "status": "DRAFT"
   }
   ```
6. Click "Execute"

## 🔧 Configuration Details

**Dependency:** `springdoc-openapi-starter-webmvc-ui` (version 2.3.0)

**Security:** JWT Bearer token authentication

**Base URL:** Configured from `app.base-url` property

## 📖 OpenAPI Spec

You can also access the raw OpenAPI specification:

- **JSON:** http://localhost:8080/v3/api-docs
- **YAML:** http://localhost:8080/v3/api-docs.yaml

## 🚀 Quick Start

1. **Start your backend:**

   ```bash
   cd backend
   mvn spring-boot:run
   ```

2. **Open Swagger UI:**

   - Navigate to http://localhost:8080/swagger-ui.html

3. **Login and get token:**

   - Use Auth Controller → POST /api/v1/auth/login

4. **Authorize:**

   - Click "Authorize" button
   - Enter: `Bearer YOUR_TOKEN`

5. **Test endpoints!**

## 💡 Tips

- **Schemas:** Click on "Schemas" at the bottom to see all DTOs
- **Try it out:** Every endpoint has a "Try it out" button for live testing
- **Response codes:** Each endpoint shows possible response codes (200, 400, 401, etc.)
- **Models:** Click on model names to see their structure
- **Download spec:** Use the `/v3/api-docs` endpoint to download the OpenAPI spec

## 🔒 Security Configuration

Swagger UI endpoints are whitelisted in `SecurityConfig.java`:

- `/swagger-ui/**`
- `/swagger-ui.html`
- `/v3/api-docs/**`
- `/swagger-resources/**`

No authentication required to view the documentation!
