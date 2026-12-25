@echo off
setlocal
set "ADMIN_URL=https://kids-english-agent.leluongbaonguyen.workers.dev/ops-baonguyen-9x7k"
if /I "%~1"=="--local" set "ADMIN_URL=http://localhost:5173/ops-baonguyen-9x7k"

set "PROFILE_DIR=%LOCALAPPDATA%\KidsAcademySuperAdmin\BrowserProfile"
if not exist "%PROFILE_DIR%" mkdir "%PROFILE_DIR%"

set "BROWSER="
if exist "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" set "BROWSER=C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
if "%BROWSER%"=="" if exist "C:\Program Files\Microsoft\Edge\Application\msedge.exe" set "BROWSER=C:\Program Files\Microsoft\Edge\Application\msedge.exe"
if "%BROWSER%"=="" if exist "C:\Program Files\Google\Chrome\Application\chrome.exe" set "BROWSER=C:\Program Files\Google\Chrome\Application\chrome.exe"

if "%BROWSER%"=="" (
  start "" "%ADMIN_URL%"
) else (
  start "" "%BROWSER%" --app="%ADMIN_URL%" --user-data-dir="%PROFILE_DIR%" --window-size=1440,920 --start-maximized
)
endlocal
