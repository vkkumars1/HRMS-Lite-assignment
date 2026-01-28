@echo off
echo Starting HRMS Lite Application...

echo.
echo ==========================================
echo Setting up Frontend...
echo ==========================================
cd frontend
if not exist node_modules (
    echo Installing frontend dependencies...
    call npm install
)
echo Building frontend...
call npm run build
if %ERRORLEVEL% NEQ 0 (
    echo Frontend build failed!
    pause
    exit /b %ERRORLEVEL%
)
cd ..

echo.
echo ==========================================
echo Setting up Backend...
echo ==========================================
cd backend
if not exist venv (
    echo Creating Python virtual environment...
    python -m venv venv
)

echo Activating virtual environment...
call venv\Scripts\activate

echo Installing backend dependencies...
pip install -r requirements.txt

echo.
echo ==========================================
echo Starting Server...
echo ==========================================
echo Server will be available at http://localhost:8000
uvicorn src.main:app --host 0.0.0.0 --port 8000 --reload

pause
