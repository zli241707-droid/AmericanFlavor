@echo off
cd /d "%~dp0"
if not exist NoShow51RC1\level.dat (echo Extract ServerPack.zip into a new folder first. & pause & exit /b 1)
powershell.exe -NoProfile -File "%~dp0Bootstrap.ps1"
if errorlevel 1 pause
