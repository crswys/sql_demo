@echo off
setlocal enabledelayedexpansion
title NovaTrust - Deploy to Vercel
cls
echo ==================================================================
echo       NOVATRUST BANK - DEPLOY TO VERCEL PRODUCTION
echo ==================================================================
echo.

cd /d "%~dp0frontend"

:: 1. Kiem tra dang nhap Vercel
echo [1/4] Kiem tra dang nhap Vercel...
call cmd.exe /c "npx.cmd --yes vercel whoami" >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [Thong bao] Ban chua dang nhap Vercel CLI.
    echo Dang mo trinh duyet de dang nhap Vercel...
    echo (Vui long nhan Continue tren trinh duyet de xac nhan)
    echo.
    call cmd.exe /c "npx.cmd --yes vercel login"
    if !ERRORLEVEL! NEQ 0 (
        echo [Loi] Dang nhap Vercel that bai.
        pause
        exit /b 1
    )
)

:: 2. Build Frontend
echo.
echo [2/4] Dang build Frontend (Vite production build)...
call cmd.exe /c "npm.cmd run build"
if %ERRORLEVEL% NEQ 0 (
    echo [Loi] Build frontend that bai.
    pause
    exit /b 1
)

:: 3. Chuan bi thu muc dist
echo.
echo [3/4] Chuan bi file cau hinh routing...
copy /y "%~dp0frontend\vercel.json" "%~dp0frontend\dist\vercel.json" >nul 2>&1
if not exist "%~dp0frontend\dist\.vercel" mkdir "%~dp0frontend\dist\.vercel"
(
  echo {
  echo   "orgId": "team_cjtwjmxj0oIRUcyceT5PLXkx",
  echo   "projectId": "prj_ioT1ktgkTPd8IbnJZGhjuEo6Ph2M"
  echo }
) > "%~dp0frontend\dist\.vercel\project.json"

:: 4. Deploy len Vercel Production
echo.
echo [4/4] Dang deploy len Vercel Production...
cd /d "%~dp0frontend\dist"
for /f "delims=" %%i in ('cmd.exe /c "npx.cmd --yes vercel deploy --prod --yes"') do (
    set DEPLOY_URL=%%i
)

echo.
echo ==================================================================
echo   DEPLOY THANH CONG LEN VERCEL!
echo ==================================================================
echo.
echo Link Vercel Production: !DEPLOY_URL!
echo.

if not exist "%~dp0frontend\.vercel" mkdir "%~dp0frontend\.vercel"
echo !DEPLOY_URL! > "%~dp0frontend\.vercel\public-url.txt"
echo [Luu y] Da luu link vao frontend\.vercel\public-url.txt.
echo Gio day khi ban chay Start-Public.bat, he thong se tu dong su dung link nay!
echo.
pause
