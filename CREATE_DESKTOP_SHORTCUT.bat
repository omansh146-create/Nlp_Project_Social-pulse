@echo off
title Create Social Pulse Desktop Shortcut
color 0a
cls

set "ROOT_DIR=%~dp0"
cd /d "%ROOT_DIR%"

"%ROOT_DIR%venv\Scripts\python.exe" scripts\create_shortcut.py

echo.
echo =====================================================================
echo  SUCCESS! A shortcut named "Social Pulse" has been placed on your Desktop!
echo.
echo  From now on, you can simply double-click the "Social Pulse" icon on your
echo  Desktop to launch both backend and frontend and open the app in your browser!
echo =====================================================================
echo.
pause
