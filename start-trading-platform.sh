#!/bin/bash

# Trading Platform Startup Script
echo "🚀 Starting TradePro Trading Platform..."

# Function to check if a port is in use
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null ; then
        return 0
    else
        return 1
    fi
}

# Start backend if not already running
if check_port 8000; then
    echo "✅ Backend already running on port 8000"
else
    echo "🔧 Starting backend server..."
    cd trade-backend
    
    # Check if virtual environment exists
    if [ ! -d "venv" ]; then
        echo "📦 Creating virtual environment..."
        python3 -m venv venv
    fi
    
    # Activate virtual environment
    source venv/bin/activate
    
    # Install dependencies
    echo "📦 Installing backend dependencies..."
    pip install -r requirements.txt
    
    # Start backend server in background
    echo "🚀 Starting FastAPI backend..."
    python main.py &
    BACKEND_PID=$!
    
    cd ..
    
    # Wait for backend to start
    echo "⏳ Waiting for backend to start..."
    sleep 5
fi

# Start frontend
echo "🎨 Starting frontend..."
cd trade-ui

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    npm install
fi

# Start frontend server
echo "🚀 Starting Next.js frontend..."
npm run dev &
FRONTEND_PID=$!

echo ""
echo "🎉 TradePro Trading Platform is starting up!"
echo ""
echo "📊 Backend API: http://localhost:8000"
echo "🖥️  Frontend UI: http://localhost:3000"
echo ""
echo "📖 API Documentation: http://localhost:8000/docs"
echo ""
echo "🔐 Authentication is now required!"
echo "   Create an account or login to access the trading platform."
echo ""
echo "Press Ctrl+C to stop both servers"

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Shutting down TradePro Trading Platform..."
    if [ ! -z "$BACKEND_PID" ]; then
        kill $BACKEND_PID 2>/dev/null
    fi
    if [ ! -z "$FRONTEND_PID" ]; then
        kill $FRONTEND_PID 2>/dev/null
    fi
    exit 0
}

# Set up signal handlers
trap cleanup SIGINT SIGTERM

# Wait for processes
wait