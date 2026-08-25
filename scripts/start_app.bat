@echo off
echo Starting BEFA Press...

:: Set Environment Variables for this session
set JAVA_HOME=C:\Program Files\Java\jdk-17
set M2_HOME=C:\Users\Ermiyas\maven\apache-maven-3.9.6
set PATH=%PATH%;%M2_HOME%\bin

:: Start Backend (credentials now in application.yml)
start "BEFA Press Backend" cmd /k "cd backend && set JWT_SECRET=5r4E2qT4h5y6w7u8i9o0p1q2s3t4u5v6w7x8y9z0a1b=&& mvn spring-boot:run"

:: Start Frontend
start "BEFA Press Frontend" cmd /k "cd frontend && npm run dev"

echo Backend and Frontend are starting in new windows.
pause
