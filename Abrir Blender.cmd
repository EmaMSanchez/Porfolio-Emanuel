@echo off
setlocal
cd /d "%~dp0"
set "scene=%~1"
if not defined scene set "scene=%~dp0studio\horizontal.blend"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0studio\start.ps1" -Scene "%scene%"
if errorlevel 1 pause
