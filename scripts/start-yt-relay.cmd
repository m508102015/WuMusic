@echo off
chcp 65001 >nul
cd /d "%~dp0.."
echo Starting WuMusic YouTube Audio Relay on http://127.0.0.1:8788 ...
echo.
node scripts\yt-relay.mjs
pause
