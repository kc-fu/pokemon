@echo off
chcp 65001 >nul
title 寶0夢 2D 全世代大對決 - 離線本機伺服器
echo 正在啟動離線本機遊戲伺服器，請稍候...
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\serve-local.ps1"
if errorlevel 1 (
  echo.
  echo 啟動過程發生異常，請確認已完整解壓縮整個資料夾後再雙擊「開始遊戲.bat」。
  pause
)
