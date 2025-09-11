#!/bin/bash

# Trading Platform Startup Script
echo "🚀 Starting TradePro Trading Platform..."

# Start backend server
echo "🔧 Starting backend server..."
cd /app/backend

# Start backend server in background
echo "🚀 Starting FastAPI backend..."
uvicorn main:app --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!

# Wait for backend to start
echo "⏳ Waiting for backend to start..."
sleep 5

# Start frontend
echo "🎨 Starting frontend..."
cd /app/frontend

# Start frontend server
echo "🚀 Starting Next.js frontend..."
npm start &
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