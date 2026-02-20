@echo off
title Web App Starter

echo ===============================
echo   🚀 Starting Web Application
echo ===============================
echo.

REM We are already in the correct folder (package.json lives here)

REM Check if Node.js is available
where node >nul 2>nul
if %errorlevel% neq 0 (
  echo ❌ Node.js is not installed or not in PATH.
  echo 👉 Download from https://nodejs.org/
  pause
  exit /b 1
)

REM Install dependencies if missing
if not exist node_modules (
  echo 📦 node_modules not found. Installing dependencies...
  npm install
)

REM Start the app
echo 🔥 Running npm start...
npm start

echo.
echo ❌ Application stopped.
pause
