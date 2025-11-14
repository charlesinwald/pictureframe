#!/bin/bash

# Digital Picture Frame - Startup Script
# This script starts both the backend and frontend servers

echo "===================================="
echo "Digital Picture Frame - Startup"
echo "===================================="
echo ""

# Check if credentials.json exists
if [ ! -f "backend/credentials.json" ]; then
    echo "❌ Error: backend/credentials.json not found!"
    echo ""
    echo "Please follow these steps:"
    echo "1. Go to https://console.cloud.google.com/"
    echo "2. Create a new project"
    echo "3. Enable Google Drive API"
    echo "4. Create OAuth 2.0 Client ID (Web application)"
    echo "5. Download credentials and save as backend/credentials.json"
    echo ""
    exit 1
fi

echo "✓ Credentials found"
echo ""

# Start backend
echo "Starting backend server..."
cd backend

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate 2>/dev/null || . venv/Scripts/activate 2>/dev/null

# Install requirements if needed
if ! python -c "import flask" 2>/dev/null; then
    echo "Installing dependencies..."
    pip install -r requirements.txt
fi

# Start Flask server in background
python app.py &
BACKEND_PID=$!
echo "✓ Backend started (PID: $BACKEND_PID)"
echo "  Running on: http://localhost:5000"
echo ""

cd ..

# Start frontend
echo "Starting frontend server..."
cd frontend

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "Installing npm dependencies..."
    npm install
fi

# Start development server
npm run dev &
FRONTEND_PID=$!
echo "✓ Frontend started (PID: $FRONTEND_PID)"
echo "  Running on: http://localhost:5173 or http://localhost:3000"
echo ""

cd ..

echo "===================================="
echo "Servers started!"
echo "===================================="
echo ""
echo "Open your browser to: http://localhost:3000"
echo ""
echo "To stop the servers:"
echo "  Press Ctrl+C in this terminal"
echo ""
echo "Logs:"
echo "  Backend: http://localhost:5000/api/health"
echo "  Frontend: Check browser console"
echo ""

# Wait for both processes
wait
