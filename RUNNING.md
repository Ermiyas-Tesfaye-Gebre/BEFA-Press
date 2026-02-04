# How to Run BEFA Press

## Setup (First Time Only)

Ensure you have restarted your terminal after the automated setup.

## 1. Backend

1. Open terminal in `backend` folder:
   ```powershell
   cd backend
   ```
2. Run:
   ```powershell
   mvn spring-boot:run
   ```

## 2. Frontend

1. Open terminal in `frontend` folder:
   ```powershell
   cd frontend
   ```
2. Run:
   ```powershell
   npm run dev
   ```

## Database Management

To restore the database (if needed):

```powershell
.\restore_db.bat
```
