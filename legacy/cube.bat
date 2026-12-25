@echo off
title Rotating shape 0/1
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0cube.ps1"
echo.
echo [Script finished. Exit code: %errorlevel%]
pause