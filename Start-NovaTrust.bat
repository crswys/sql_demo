@echo off
title NovaTrust Bank - Cybersecurity Lab Launcher
cd /d "%~dp0"

where node >nul 2>nul
if %errorlevel% neq 0 (
  if exist "C:\Program Files\nodejs\node.exe" (
    set "PATH=C:\Program Files\nodejs;%PATH%"
  )
)

where node >nul 2>nul
if %errorlevel% neq 0 (
  echo [LOI] Khong tim thay Node.js tren may. Vui long cai dat Node.js LTS truoc.
  pause
  exit /b 1
)

node scripts\start-all.mjs %*
if %errorlevel% neq 0 (
  echo.
  echo [LOI] He thong dung voi ma loi %errorlevel%.
  pause
  exit /b %errorlevel%
)
