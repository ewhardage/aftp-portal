#!/bin/bash
# Start API script - Kills existing process and starts fresh

echo "🔧 Clearing port 5002..."
lsof -ti:5002 | xargs kill -9 2>/dev/null
sleep 1

echo "🚀 Starting API server..."
cd "$(dirname "$0")"
dotnet run --urls "http://localhost:5002"
