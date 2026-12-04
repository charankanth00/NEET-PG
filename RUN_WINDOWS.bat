@echo off
setlocal
cd /d "%~dp0"
echo PG Notebook - Phase 1 Development
where python >nul 2>nul
if errorlevel 1 (
 echo Please install Python 3 and select Add Python to PATH.
 pause
 exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
 echo Please install Node.js LTS, then reopen this file.
 pause
 exit /b 1
)
python -m database.seed
if errorlevel 1 (
 echo Database setup failed. Check the error above.
 pause
 exit /b 1
)
start "PG Notebook API" cmd /k "python -m backend.api.server"
for /f %%p in ('python scripts\pick_port.py') do set "PG_PORT=%%p"
if not defined PG_PORT (
 echo Could not find an available frontend port.
 pause
 exit /b 1
)
cd frontend
call npm install
if errorlevel 1 (
 echo Dependency install failed. Check your internet connection.
 pause
 exit /b 1
)
call npm run build
if errorlevel 1 (
 echo React build failed. Copy the error for diagnosis.
 pause
 exit /b 1
)
echo.
echo --------------------------------------------
echo  PG Notebook will run at:
echo  http://127.0.0.1:%PG_PORT%
echo  IMPORTANT: Open this address, NOT an old tab.
echo --------------------------------------------
echo.
call npm run dev -- --port %PG_PORT% --strictPort
pause
