@echo off
title AITGF Launcher

echo ===================================================
echo   AITGF Academic Research Prototype Launcher
echo ===================================================
echo.
echo Starting Backend (Flask port 5000) and Frontend (Vite port 3000)...
echo.

:: Launch Backend in separate terminal window
start "AITGF Backend" cmd /c "title AITGF Backend && cd /d %~dp0backend && python app.py"

:: Launch Frontend in separate terminal window
start "AITGF Frontend" cmd /c "title AITGF Frontend && cd /d %~dp0frontend && npx vite"

echo.
echo Both servers are starting!
echo  - Backend API:  http://127.0.0.1:5000
echo  - Frontend App: http://localhost:3000
echo.
echo ===================================================
echo PRESS ANY KEY TO STOP ALL PROCESSES AND CLOSE SERVERS
echo ===================================================
pause > nul

echo.
echo Stopping backend (port 5000) and frontend (port 3000)...

:: Use PowerShell to cleanly terminate processes listening on ports 5000 and 3000
powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 5000,3000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }"

:: Close launched cmd windows if any remain
taskkill /FI "WINDOWTITLE eq AITGF Backend*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq AITGF Frontend*" /F >nul 2>&1

echo.
echo All processes stopped. Goodbye!
timeout /t 2 > nul
