@echo off
echo ========================================
echo AI Research Copilot - Full Stack Launcher
echo ========================================
echo.
echo This will start both:
echo 1. Backend (FastAPI) on port 8000
echo 2. Frontend (React) on port 3000
echo.
echo Press any key to continue...
pause >nul

echo.
echo Starting Backend...
start cmd /k "cd /d %~dp0 && call start-backend.bat"

timeout /t 5 /nobreak >nul

echo Starting Frontend...
start cmd /k "cd /d %~dp0 && npm start"

echo.
echo ========================================
echo Both services are starting...
echo.
echo Backend: http://localhost:8000
echo Backend Docs: http://localhost:8000/docs
echo Frontend: http://localhost:3000
echo ========================================
echo.
echo Two windows will open. Close them to stop the services.
echo Press any key to exit this launcher...
pause >nul
