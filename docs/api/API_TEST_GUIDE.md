# BEFA Press API Testing Guide

Base URL: `http://localhost:9090/api/v1`

---

## 🔐 Authentication APIs

### 1. Register New User

```http
POST /auth/register
Content-Type: application/json

{
  "fullName": "Dr. Abebe Bekele",
  "email": "abebe@example.com",
  "password": "Test@12345",
  "affiliation": "Addis Ababa University",
  "expertiseField": "Political Science",
  "bio": "Political analyst with 10 years of experience"
}
```

### 2. Login

```http
POST /auth/login
Content-Type: application/json

{
  "email": "abebe@example.com",
  "password": "Test@12345"
}
```

### 3. Verify OTP

```http
POST /auth/verify-otp
Content-Type: application/json

{
  "email": "abebe@example.com",
  "otpCode": "123456"
}
```

### 4. Refresh Token

```http
POST /auth/refresh
Content-Type: application/json

{
  "refreshToken": "your-refresh-token-here"
}
```

### 5. Forgot Password

```http
POST /auth/forgot-password?email=abebe@example.com
```

### 6. Reset Password

```http
POST /auth/reset-password?email=abebe@example.com&otpCode=123456&newPassword=NewPass@123
```

### 7. Get Profile (Authenticated)

```http
GET /auth/profile
Authorization: Bearer <access_token>
```

---

## 📰 News APIs (Public)

### 1. Get All News

```http
GET /news?page=0&size=10&sortBy=publishedAt
```

### 2. Get News by ID

```http
GET /news/1
```

### 3. Get News by Slug

```http
GET /news/slug/ethiopia-announces-major-economic-reforms
```

### 4. Get Breaking News

```http
GET /news/breaking?limit=5
```

### 5. Get Featured News

```http
GET /news/featured
```

### 6. Get Trending News

```http
GET /news/trending?limit=10
```

### 7. Get Related News

```http
GET /news/1/related?limit=5
```

### 8. Search News

```http
GET /news/search?q=economy&page=0&size=10
```

### 9. Increment View Count

```http
POST /news/1/view
```

---

## 💭 Opinion APIs (Public)

### 1. Get All Opinions

```http
GET /opinions?page=0&size=10
```

### 2. Get Opinion by ID

```http
GET /opinions/1
```

### 3. Get Opinion by Slug

```http
GET /opinions/slug/the-future-of-ethiopian-democracy
```

### 4. Get Featured Opinions

```http
GET /opinions/featured
```

### 5. Get Opinions by Author

```http
GET /opinions/author/1?page=0&size=10
```

### 6. Increment View Count

```http
POST /opinions/1/view
```

---

## 📁 Category APIs (Public)

### 1. Get All Categories

```http
GET /categories
```

### 2. Get Category by Slug

```http
GET /categories/politics
```

### 3. Get News by Category

```http
GET /categories/politics/news?page=0&size=10
```

---

## 💬 Comment APIs

### 1. Get Comments for News

```http
GET /comments/news/1?page=0&size=20
```

### 2. Create Comment (Guest)

```http
POST /comments/news/1
Content-Type: application/json

{
  "content": "This is a very insightful article!",
  "guestName": "Guest User",
  "guestEmail": "guest@example.com"
}
```

### 3. Create Comment (Authenticated)

```http
POST /comments/news/1
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "content": "Great analysis on the economic reforms.",
  "parentId": null
}
```

### 4. Reply to Comment

```http
POST /comments/news/1
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "content": "I agree with your point.",
  "parentId": 5
}
```

### 5. Report Comment

```http
POST /comments/1/report
```

---

## 📤 Export APIs (Public)

### 1. Export News to PDF

```http
GET /export/news/1/pdf
```

Response: PDF file download

### 2. Export News to Word

```http
GET /export/news/1/word
```

Response: DOCX file download

### 3. Export Opinion to PDF

```http
GET /export/opinion/1/pdf
```

### 4. Export Opinion to Word

```http
GET /export/opinion/1/word
```

---

## 🔗 Share APIs (Public)

### 1. Get Share Links for News

```http
GET /share/news/1
```

Response:

```json
{
  "facebook": "https://www.facebook.com/sharer/...",
  "twitter": "https://twitter.com/intent/tweet?...",
  "linkedin": "https://www.linkedin.com/shareArticle?...",
  "whatsapp": "https://api.whatsapp.com/send?...",
  "telegram": "https://t.me/share/url?...",
  "email": "mailto:?...",
  "copyLink": "https://befapress.com/news/..."
}
```

### 2. Get Share Links for Opinion

```http
GET /share/opinion/1
```

---

## 📬 Subscription APIs (Public)

### 1. Subscribe

```http
POST /subscriptions/subscribe
Content-Type: application/json

{
  "email": "reader@example.com"
}
```

Response:

```json
{
  "id": 1,
  "email": "reader@example.com",
  "username": "reader",
  "status": "ACTIVE",
  "startDate": "2025-12-30T13:40:00",
  "endDate": "2026-01-29T13:40:00"
}
```

### 2. Check Subscription Status

```http
GET /subscriptions/status?email=reader@example.com
```

### 3. Unsubscribe

```http
POST /newsletter/unsubscribe?email=subscriber@example.com
```

---

### Admin Subscription Management (Requires ADMIN Role)

#### 1. Get All Subscriptions

```http
GET /admin/subscriptions?page=0&size=10
Authorization: Bearer <admin_token>
```

#### 2. Extend Subscription

```http
PUT /admin/subscriptions/1/extend?days=30
Authorization: Bearer <admin_token>
```

####

3. Update Subscription Status

```http
PUT /admin/subscriptions/1/status?status=EXPIRED
Authorization: Bearer <admin_token>
```

Status values: `ACTIVE`, `EXPIRING_SOON`, `EXPIRED`

#### 4. Send Promotional Emails

```http
POST /admin/subscriptions/send-promotional
Authorization: Bearer <admin_token>
```

---

## 🔧 Admin APIs (Requires ADMIN/EDITOR Role)

### Admin News Management

#### 1. Get All News (Admin)

```http
GET /admin/news?page=0&size=10&status=PUBLISHED
Authorization: Bearer <admin_token>
```

#### 2. Create News

```http
POST /admin/news
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "title": "Ethiopia Launches New Development Initiative",
  "titleAmharic": "ኢትዮጵያ አዲስ የልማት ተነሳሽነት ጀመረች",
  "slug": "ethiopia-launches-new-development-initiative",
  "excerpt": "Government announces major development project.",
  "content": "<p>The Ethiopian government has announced...</p>",
  "categoryId": 2,
  "status": "DRAFT",
  "isFeatured": true,
  "isBreaking": false,
  "tags": "development,economy,government"
}
```

#### 3. Update News

```http
PUT /admin/news/1
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "title": "Updated Title",
  "content": "<p>Updated content...</p>",
  "categoryId": 1,
  "status": "PUBLISHED"
}
```

#### 4. Delete News

```http
DELETE /admin/news/1
Authorization: Bearer <admin_token>
```

#### 5. Publish News

```http
PUT /admin/news/1/publish
Authorization: Bearer <admin_token>
```

---

### Admin Opinion Management

#### 1. Get All Opinions (Admin)

```http
GET /admin/opinions?page=0&size=10&status=PENDING
Authorization: Bearer <admin_token>
```

#### 2. Approve Opinion

```http
PUT /admin/opinions/1/approve
Authorization: Bearer <admin_token>
```

#### 3. Reject Opinion

```http
PUT /admin/opinions/1/reject?reason=Content does not meet guidelines
Authorization: Bearer <admin_token>
```

#### 4. Set Featured

```http
PUT /admin/opinions/1/featured?featured=true
Authorization: Bearer <admin_token>
```

---

### Admin Comment Moderation

#### 1. Get Pending Comments

```http
GET /admin/comments/pending?page=0&size=20
Authorization: Bearer <admin_token>
```

#### 2. Get Reported Comments

```http
GET /admin/comments/reported?page=0&size=20
Authorization: Bearer <admin_token>
```

#### 3. Approve Comment

```http
PUT /admin/comments/1/approve
Authorization: Bearer <admin_token>
```

#### 4. Reject Comment

```http
PUT /admin/comments/1/reject
Authorization: Bearer <admin_token>
```

---

### Admin Category Management

#### 1. Create Category

```http
POST /admin/categories
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Education",
  "nameAmharic": "ትምህርት",
  "slug": "education",
  "description": "Education news and updates",
  "icon": "book",
  "displayOrder": 11
}
```

#### 2. Update Category

```http
PUT /admin/categories/1
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Updated Category Name",
  "displayOrder": 5
}
```

#### 3. Delete Category

```http
DELETE /admin/categories/1
Authorization: Bearer <admin_token>
```

---

## 📝 Intellectual APIs (Requires INTELLECTUAL Role)

### 1. Get My Opinions

```http
GET /intellectual/opinions?page=0&size=10
Authorization: Bearer <intellectual_token>
```

### 2. Create Opinion

```http
POST /intellectual/opinions
Authorization: Bearer <intellectual_token>
Content-Type: application/json

{
  "title": "Reflections on Ethiopian Economic Policy",
  "slug": "reflections-on-ethiopian-economic-policy",
  "excerpt": "An analysis of recent economic reforms.",
  "content": "<p>In this article, I examine...</p>",
  "status": "DRAFT"
}
```

> **Note:** Set `status` to `"PENDING"` to submit directly for admin review.

### 3. Update Opinion

```http
PUT /intellectual/opinions/1
Authorization: Bearer <intellectual_token>
Content-Type: application/json

{
  "title": "Updated Title",
  "content": "<p>Updated content...</p>"
}
```

### 4. Submit for Review

```http
POST /intellectual/opinions/1/submit
Authorization: Bearer <intellectual_token>
```

---

## 📊 Swagger UI

Access interactive API documentation at:

```
http://localhost:9090/api/v1/swagger-ui.html
```

---

## 🧪 Test Users

| Role         | Email                      | Password   |
| ------------ | -------------------------- | ---------- |
| Super Admin  | admin@befapress.com        | Admin@123  |
| Intellectual | intellectual@befapress.com | Writer@123 |

---

## 📌 Response Formats

### Success Response

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... }
}
```

### Error Response

```json
{
  "success": false,
  "message": "Error description",
  "timestamp": "2025-12-25T10:00:00Z",
  "path": "/api/v1/endpoint"
}
```

### Paginated Response

```json
{
  "content": [ ... ],
  "page": 0,
  "size": 10,
  "totalElements": 100,
  "totalPages": 10,
  "first": true,
  "last": false
}
```
