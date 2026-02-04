# Running BEFA Press Locally (CMD/PowerShell)

This guide explains how to run the BEFA Press application locally using the command line on Windows.

## 📋 Prerequisites

Ensure you have the following installed:

1.  **Java JDK 17+**: Verify with `java -version`
2.  **Node.js 18+**: Verify with `node -v`
3.  **Maven**: Verify with `mvn -v`
4.  **MySQL Server**: Running on port `3306`

## 🗄️ 1. Database Setup

1.  Open MySQL Workbench or CMD.
2.  Ensure a database named `befapress` exists:
    ```sql
    CREATE DATABASE befapress;
    ```
3.  Ensure the user has permissions (matches `application.yml`):

    - **Username**: `befauser`
    - **Password**: `befapassword`

    _If you use different credentials, update `backend/src/main/resources/application.yml`._

## 🚀 2. Backend Setup

Open a new Command Prompt or PowerShell window:

```cmd
cd backend

# Option A: Run using Maven Plugin (Recommended for Dev)
mvn spring-boot:run

# Option B: Build and Run JAR
mvn clean package -DskipTests
java -jar target/befa-press-backend-1.0.0.jar
```

- **Success**: You should see `Started BefaPressBackendApplication in ... seconds`
- **Port**: The server runs on `http://localhost:9090`
- **Swagger UI**: `http://localhost:9090/api/v1/swagger-ui.html`

## 🎨 3. Frontend Setup

Open a **separate** Command Prompt or PowerShell window:

```cmd
cd frontend

# 1. Install dependencies (first time only)
npm install

# 2. Start development server
npm run dev
```

- **Success**: You should see request to open `http://localhost:5173`
- **Access**: Open your browser to `http://localhost:5173`

## 🧪 4. Running Tests

To run the full test suite:

```cmd
cd tests
npm run test:all
```

## ⚠️ Troubleshooting

**Backend won't start?**

- **Port 9090 in use**: Close other java processes or change `server.port` in `application.yml`.
- **Database error**: Check MySQL is running and credentials are correct.

**Frontend can't connect to Backend?**

- Ensure Backend is running on port 9090.
- Check browser console (F12) for CORS errors.
