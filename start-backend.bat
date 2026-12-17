@echo off
title EcoLoop AI - Backend Server (FastAPI)
echo ========================================================
echo  Starting EcoLoop AI Backend Server on http://localhost:8000
echo ========================================================
cd backend
.venv\Scripts\uvicorn.exe main:app --reload --port 8000 --host 0.0.0.0
pause
