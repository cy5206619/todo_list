@echo off
title Todo Reminder
cd /d "%~dp0"

if not exist "node_modules" (
  echo Installing dependencies...
  call npm install
  if errorlevel 1 goto error
)

if not exist "dist\index.html" (
  echo Building the application...
  call npm run build
  if errorlevel 1 goto error
)

echo Starting Todo Reminder...
node server.cjs
goto end

:error
echo.
echo Startup failed. Please make sure Node.js is installed.
pause

:end
