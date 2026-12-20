@echo off
setlocal
title Finpet
cd /d "%~dp0"
where node.exe >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found. Please install Node.js and try again.
  pause
  exit /b 1
)
if not exist "node_modules\vite\bin\vite.js" (
  where npm.cmd >nul 2>nul
  if errorlevel 1 (
    echo npm was not found. Please reinstall Node.js and try again.
    pause
    exit /b 1
  )
  echo Installing Finpet dependencies. Please wait...
  call npm.cmd ci
  if errorlevel 1 (
    echo Installation failed. Please check your internet connection.
    pause
    exit /b 1
  )
)
node.exe "%~dp0scripts\start.mjs"
if errorlevel 1 pause
endlocal
