@echo off
setlocal
cd /d "%~dp0"
echo.
echo Sparkrive Karting - Local Race Control
if not exist node_modules (
  echo First-time setup: installing website packages...
  call npm install
  if errorlevel 1 (
    echo.
    echo Setup could not finish. Check your internet connection and run this file again.
    pause
    exit /b 1
  )
)
echo Starting Sparkrive Karting...
start "" http://localhost:3000
call npm run dev
pause
