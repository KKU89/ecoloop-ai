@echo off
title EcoLoop AI - Full Platform Launcher
echo ========================================================
echo  Launching EcoLoop AI Platform (Backend + Frontend)
echo ========================================================
start "EcoLoop Backend" cmd /c "start-backend.bat"
timeout /t 3 /nobreak >nul
start "EcoLoop Frontend" cmd /c "start-frontend.bat"
echo.
echo Both servers are launching:
echo  - Backend API: http://localhost:8000 (Swagger docs: http://localhost:8000/docs)
echo  - Frontend Web: http://localhost:5173
echo.
pause
