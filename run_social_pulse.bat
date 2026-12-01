@echo off
echo ========================================================
echo         STARTING SOCIAL PULSE FULL-STACK PLATFORM
echo ========================================================
echo.

echo [1/2] Starting Python FastAPI Backend on http://127.0.0.1:8000 ...
start "Social Pulse Backend" cmd /k "cd backend && ..\venv\Scripts\uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload"

echo [2/2] Starting Vite React Frontend on http://localhost:5173 ...
start "Social Pulse Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================================
echo Both servers have been launched in separate terminal windows!
echo Open your browser and navigate to: http://localhost:5173
echo Backend API Docs are available at: http://127.0.0.1:8000/docs
echo ========================================================
pause
