@echo off
title Push NovaTrust to GitHub
cls
echo ==================================================================
echo       NOVATRUST BANK - PUSH CODE TO GITHUB (SQL_DEMO)
echo ==================================================================
echo.
echo Dang day source code len GitHub: https://github.com/crswys/sql_demo...
echo (Neu co cua so yeu cau dang nhap GitHub, vui long chon Sign in with your browser)
echo.

git push -u origin main

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ==================================================================
    echo   PUSH LEN GITHUB THANH CONG!
    echo ==================================================================
    echo Repo: https://github.com/crswys/sql_demo
) else (
    echo.
    echo [Loi] Day code len GitHub that bai. Vui long kiem tra lai ket noi hoac dang nhap GitHub.
)

echo.
pause
