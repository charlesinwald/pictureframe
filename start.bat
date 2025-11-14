@echo off
REM Digital Picture Frame - Startup Script (Windows)
REM This script starts both the backend and frontend servers

echo ====================================
echo Digital Picture Frame - Startup
echo ====================================
echo.

REM Check if credentials.json exists
if not exist "backend\credentials.json" (
    echo X Error: backend\credentials.json not found!
    echo.
    echo Please follow these steps:
    echo 1. Go to https://console.cloud.google.com/
    echo 2. Create a new project
    echo 3. Enable Google Drive API
    echo 4. Create OAuth 2.0 Client ID (Web application)
    echo 5. Download credentials and save as backend\credentials.json
    echo.
    pause
    exit /b 1
)

echo Credentials found
echo.

REM Start backend
echo Starting backend server...
cd backend

REM Check if virtual environment exists
if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
)

REM Activate virtual environment
call venv\Scripts\activate.bat

REM Install requirements if needed
python -c "import flask" >nul 2>&1
if errorlevel 1 (
    echo Installing dependencies...
    pip install -r requirements.txt
)

REM Start Flask server
start "Digital Picture Frame - Backend" python app.py
echo Backend started
echo   Running on: http://localhost:5000
echo.

cd ..

REM Start frontend
echo Starting frontend server...
cd frontend

REM Install dependencies if needed
if not exist "node_modules" (
    echo Installing npm dependencies...
    call npm install
)

REM Start development server
start "Digital Picture Frame - Frontend" cmd /k npm run dev
echo Frontend started
echo   Running on: http://localhost:3000
echo.

cd ..

echo ====================================
echo Servers started!
echo ====================================
echo.
echo Open your browser to: http://localhost:3000
echo.
echo Close the command windows to stop the servers
echo.

pause
