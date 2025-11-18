#!/bin/bash
echo "🚀 Starting LogoGenius Services..."

# Start Python AI Backend
echo "Starting AI Backend on port 8000..."
cd ai_model
source venv/bin/activate
uvicorn app:app --host 0.0.0.0 --port 8000 --reload &
AI_PID=$!

# Start .NET Backend
echo "Starting .NET Backend on port 5000..."
cd ../Backend/LogoGenius.API
dotnet run &
DOTNET_PID=$!

# Start Frontend
echo "Starting Frontend on port 5173..."
cd ../../Frontend
npm run dev &
FRONTEND_PID=$!

echo "✅ All services started!"
echo "🔗 Frontend: http://localhost:5173"
echo "🔗 .NET API: http://localhost:5000"
echo "🔗 AI API: http://localhost:8000"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait for Ctrl+C
trap "kill $AI_PID $DOTNET_PID $FRONTEND_PID; exit" INT
wait