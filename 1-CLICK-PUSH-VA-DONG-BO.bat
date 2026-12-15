@echo off
chcp 65001 >nul
title Kids English Agent - 1-CLICK PUSH GITHUB & DONG BO TAT CA
cd /d "%~dp0"

echo.
echo ========================================================================
echo   KIDS ENGLISH AGENT - 1-CLICK PUSH GITHUB ^& DONG BO TAT CA
echo ========================================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [LOI] Khong tim thay Node.js! Vui long cai dat Node.js >= 18 truoc.
  pause
  exit /b 1
)

node scripts\one-click-sync-all.mjs %*
set EXIT_CODE=%ERRORLEVEL%

echo.
if %EXIT_CODE% equ 0 (
  echo ========================================================================
  echo   HOAN TAT! Nhan phim bat ky de dong cua so nay...
  echo ========================================================================
) else (
  echo ========================================================================
  echo   CO LOI XAY RA (Ma loi: %EXIT_CODE%). Xem chi tiet o tren!
  echo ========================================================================
)
pause
exit /b %EXIT_CODE%
