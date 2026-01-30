@echo off
echo ========================================
echo BK Construction Manager - Quick Start
echo ========================================
echo.
echo Starting local development server...
echo.
echo Your app will open at: http://localhost:8000
echo.
echo Press Ctrl+C to stop the server
echo.
echo ========================================

cd /d "%~dp0"
python -m http.server 8000
