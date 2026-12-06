@echo off
title Dryer Monitoring Dashboard
cd /d "%~dp0"
echo Starting Dryer Monitoring Dashboard on http://localhost:5000 ...
node app.cjs
pause
