#!/bin/bash
# Start Frontend script

echo "🚀 Starting Frontend..."

cd "$(dirname "$0")"

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
  echo "📦 Installing dependencies..."
  
  # Try pnpm first, fallback to npm
  if command -v pnpm &> /dev/null; then
    echo "Using pnpm..."
    pnpm install
  elif command -v npm &> /dev/null; then
    echo "Using npm..."
    npm install
  else
    echo "❌ Error: Neither pnpm nor npm found!"
    echo "Please install Node.js and npm, or install pnpm:"
    echo "  npm install -g pnpm"
    exit 1
  fi
fi

# Start dev server
if command -v pnpm &> /dev/null; then
  echo "Starting with pnpm..."
  pnpm dev
elif command -v npm &> /dev/null; then
  echo "Starting with npm..."
  npm run dev
else
  echo "❌ Error: No package manager found!"
  exit 1
fi
