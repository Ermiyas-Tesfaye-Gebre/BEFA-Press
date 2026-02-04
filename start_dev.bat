@echo off
echo Starting BEFA Press in DEVELOPMENT Mode (Hot Reload)...
echo.
echo Changes to source code will reflect automatically!
echo.
docker-compose -f docker-compose.dev.yml up --build
pause
