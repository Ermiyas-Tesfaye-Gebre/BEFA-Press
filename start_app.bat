@echo off
echo Starting BEFA Press...

:: Set Environment Variables for this session
set JAVA_HOME=C:\Program Files\Java\jdk-17
set M2_HOME=C:\Users\Ermiyas\maven\apache-maven-3.9.6
set PATH=%PATH%;%M2_HOME%\bin

:: Start Backend
start "BEFA Press Backend" cmd /k "cd backend && mvn spring-boot:run"

:: Start Frontend
start "BEFA Press Frontend" cmd /k "cd frontend && npm run dev"

echo Backend and Frontend are starting in new windows.
pause
