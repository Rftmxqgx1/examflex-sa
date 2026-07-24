@echo off
setlocal enabledelayedexpansion

echo Stopping any existing Node processes...
pkill -f "node dist/main.js" 2>nul
echo Stopped all Node processes.

echo Building Nest project...
npx nest build
echo Build complete.

echo Starting ExamFlex SA server on port 3003...
set PORT=3003
set DB_SYNCHRONIZE=true
node dist/main.js