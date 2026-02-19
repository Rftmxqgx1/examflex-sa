@echo off
REM ExamFlex SA - Windows Setup Script

echo ==========================================
echo   ExamFlex SA - Setup Script
echo ==========================================

REM Check Node.js
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo Node.js is not installed. Please install Node.js 18+ first.
    exit /b 1
)

echo Node.js version: 
node --version

REM Setup Backend
echo.
echo Setting up Backend...
cd backend

echo Installing backend dependencies...
call npm install

echo Building backend...
call npm run build

if %errorlevel% neq 0 (
    echo Backend build failed!
    exit /b 1
)
echo Backend built successfully!

cd ..

REM Setup Frontend
echo.
echo Setting up Frontend...
cd frontend

echo Installing frontend dependencies...
call npm install

cd ..

REM Create environment files
echo.
echo Setting up environment files...
if not exist backend\.env copy backend\.env.example backend\.env

echo.
echo ==========================================
echo   Setup Complete!
echo ==========================================
echo.
echo To start the backend:
echo   cd backend
echo   npm run start:dev
echo.
echo To start the frontend:
echo   cd frontend
echo   npx expo start
echo.
echo API will be available at: http://localhost:3000
echo.

pause
