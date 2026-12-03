@echo off
title Statex-IDC Backend Server
echo ========================================================
echo       Starting Statex-IDC Backend & Database
echo ========================================================
echo.

:: 1. Check if MySQL is already running
tasklist /FI "IMAGENAME eq mysqld.exe" 2>NUL | find /I /N "mysqld.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo [OK] MySQL is already running.
) else (
    echo [*] Starting MySQL service...
    start "" /B "C:\xampp\mysql\bin\mysqld.exe" --defaults-file="C:\xampp\mysql\bin\my.ini" --standalone
    timeout /t 2 /nobreak >nul
    echo [OK] MySQL started.
)

:: 2. Start PHP Built-in Server
echo [*] Starting PHP Web Server on http://localhost:8000 ...
echo [INFO] Press Ctrl+C at any time to stop the server.
echo.
echo Opening browser: http://localhost:8000/login.html
start http://localhost:8000/login.html

php -S localhost:8000
pause

