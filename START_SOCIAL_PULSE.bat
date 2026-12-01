@echo off
title Social Pulse - Starting Up...
color 0B
cls

echo.
echo  ============================================================
echo   SOCIAL PULSE - AI-Powered NLP Analytics Platform
echo   Sentiment, Topic and Demographic Analytics
echo  ============================================================
echo.
echo  [*] Starting Social Pulse. Please wait...
echo.

:: ─── Set working directory to this script's folder ───────────────────────────
cd /d "%~dp0"
set "PROJECT=%~dp0"

:: ─── 1. CHECK PYTHON ─────────────────────────────────────────────────────────
echo  [1/6] Checking Python installation...
python --version >nul 2>&1
if errorlevel 1 (
    echo.
    echo  [ERROR] Python is not installed or not in PATH!
    echo  Please install Python 3.10+ from https://python.org
    echo  Make sure to check "Add Python to PATH" during install.
    echo.
    pause
    exit /b 1
)
echo         Python found OK.

:: ─── 2. CHECK / CREATE VENV ──────────────────────────────────────────────────
echo  [2/6] Checking virtual environment...
if not exist "%PROJECT%backend\venv\Scripts\python.exe" (
    echo         Virtual environment missing. Creating now...
    echo         This takes about 30 seconds - only happens once.
    python -m venv "%PROJECT%backend\venv"
    if errorlevel 1 (
        echo  [ERROR] Could not create virtual environment!
        pause
        exit /b 1
    )
    echo         Virtual environment created OK.
) else (
    echo         Virtual environment found OK.
)

:: ─── 3. INSTALL / UPDATE PACKAGES ────────────────────────────────────────────
echo  [3/6] Checking Python packages...
"%PROJECT%backend\venv\Scripts\python.exe" -c "import fastapi, uvicorn, nltk, sklearn, vaderSentiment" >nul 2>&1
if errorlevel 1 (
    echo         Installing packages - takes 2-4 minutes, only happens once...
    "%PROJECT%backend\venv\Scripts\pip.exe" install -r "%PROJECT%backend\requirements.txt" --quiet
    if errorlevel 1 (
        echo  [ERROR] Package installation failed! Check your internet connection.
        pause
        exit /b 1
    )
    echo         All packages installed OK.
) else (
    echo         All packages found OK.
)

:: ─── 4. DOWNLOAD NLTK DATA ───────────────────────────────────────────────────
echo  [4/6] Checking NLTK language data...
"%PROJECT%backend\venv\Scripts\python.exe" "%PROJECT%backend\scripts\setup_nltk.py"
echo         NLTK data ready.

:: ─── 5. START BACKEND ────────────────────────────────────────────────────────
echo  [5/6] Starting Backend (FastAPI on port 8000)...
set "BACKEND_VENV=%PROJECT%backend\venv\Scripts\uvicorn.exe"
set "BACKEND_DIR=%PROJECT%backend"
start "Social Pulse Backend" /min cmd /k "cd /d "%BACKEND_DIR%" && "%BACKEND_VENV%" app.main:app --host 127.0.0.1 --port 8000 --reload"
echo         Backend starting on http://127.0.0.1:8000

:: Wait for backend to actually be ready
echo         Waiting for backend to be ready (up to 30 sec)...
set /a tries=0
:wait_backend
set /a tries+=1
"%PROJECT%backend\venv\Scripts\python.exe" -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/datasets', timeout=2)" >nul 2>&1
if errorlevel 1 (
    if %tries% LSS 15 (
        timeout /t 2 /nobreak >nul
        goto wait_backend
    )
    echo         Backend may still be loading - continuing anyway...
) else (
    echo         Backend is READY!
)

:: ─── 6. START FRONTEND ───────────────────────────────────────────────────────
echo  [6/6] Starting Frontend (React on port 5173)...
set "FRONTEND_DIR=%PROJECT%frontend"
start "Social Pulse Frontend" /min cmd /k "cd /d "%FRONTEND_DIR%" && npm run dev"
echo         Frontend starting on http://localhost:5173

:: Give frontend time to compile
echo         Waiting for frontend to compile (15 sec)...
timeout /t 15 /nobreak >nul

:: ─── OPEN BROWSER ────────────────────────────────────────────────────────────
echo.
echo  ============================================================
echo   Social Pulse is RUNNING!
echo.
echo   Open in browser : http://localhost:5173
echo   Backend API     : http://127.0.0.1:8000
echo   API Explorer    : http://127.0.0.1:8000/docs
echo  ============================================================
echo.
start "" "http://localhost:5173"
echo  Browser opened!
echo.
echo  To STOP Social Pulse:
echo    - Close the "Social Pulse Backend" window in the taskbar
echo    - Close the "Social Pulse Frontend" window in the taskbar
echo.
echo  You can close THIS window now.
echo.
pause
