param(
  [string]$AdminUrl = "https://kids-english-agent.leluongbaonguyen.workers.dev/ops-baonguyen-9x7k",
  [string]$ShortcutName = "Kids Academy - SUPER ADMIN"
)

$ErrorActionPreference = "Stop"

# 1. Resolve persistent local AppData directory for icon + dedicated Admin browser profile
$AppDir = Join-Path $env:LOCALAPPDATA "KidsAcademySuperAdmin"
$ProfileDir = Join-Path $AppDir "BrowserProfile"
New-Item -ItemType Directory -Force -Path $AppDir | Out-Null
New-Item -ItemType Directory -Force -Path $ProfileDir | Out-Null

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RepoIcon = Join-Path $ScriptDir "kids-admin-portal.ico"
$InstalledIcon = Join-Path $AppDir "kids-admin-portal.ico"

if (Test-Path $RepoIcon) {
  Copy-Item -Path $RepoIcon -Destination $InstalledIcon -Force
}

# 2. Detect Chromium browser (prefer Microsoft Edge, fallback Google Chrome)
$BrowserCandidates = @(
  "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
  "C:\Program Files\Microsoft\Edge\Application\msedge.exe",
  "C:\Program Files\Google\Chrome\Application\chrome.exe",
  "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
)
$BrowserExe = $BrowserCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1

if (-not $BrowserExe) {
  throw "Khong tim thay Microsoft Edge hoac Google Chrome tren may tinh."
}

$AppArgs = "--app=`"$AdminUrl`" --user-data-dir=`"$ProfileDir`" --window-size=1440,920 --start-maximized"

$DesktopDir = [Environment]::GetFolderPath("Desktop")
$StartMenuDir = [Environment]::GetFolderPath("Programs")

$WshShell = New-Object -ComObject WScript.Shell

function Create-AdminLnk {
  param([string]$LnkPath)
  $Sc = $WshShell.CreateShortcut($LnkPath)
  $Sc.TargetPath = $BrowserExe
  $Sc.Arguments = $AppArgs
  $Sc.WorkingDirectory = $AppDir
  $Sc.Description = "Kids Academy Pro - Cong Sieu Quan Tri He Thong (Super Admin Portal)"
  if (Test-Path $InstalledIcon) {
    $Sc.IconLocation = "$InstalledIcon,0"
  }
  $Sc.Save()
}

$DesktopLnk = Join-Path $DesktopDir "$ShortcutName.lnk"
$StartMenuLnk = Join-Path $StartMenuDir "$ShortcutName.lnk"

Create-AdminLnk -LnkPath $DesktopLnk
Create-AdminLnk -LnkPath $StartMenuLnk

Write-Output "INSTALLED_DESKTOP=$DesktopLnk"
Write-Output "INSTALLED_STARTMENU=$StartMenuLnk"
Write-Output "BROWSER=$BrowserExe"
Write-Output "ADMIN_URL=$AdminUrl"
Write-Output "PROFILE_DIR=$ProfileDir"
