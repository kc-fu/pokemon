@echo off
setlocal
pushd "%~dp0"
title Pokemon 2D Arena - Local Server
echo Starting local game server...
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "scripts\serve-local.ps1" %*
set "ERR=%ERRORLEVEL%"
popd
if not "%ERR%"=="0" (
  echo.
  echo [ERROR] Failed to start local server. Please make sure the entire ZIP folder is extracted.
  pause
)
endlocal
