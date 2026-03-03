#!/bin/bash

# Health Care Assistant Demo - Quick Setup
set -e

echo "======================================"
echo "💬 Health Care Assistant Demo Setup"
echo "======================================"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found!"
    echo "Download from: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js: $(node -v)"
echo "✅ npm: $(npm -v)"
echo ""

# Install expo-cli
echo "📦 Installing Expo CLI..."
npm install -g expo-cli

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Setup env
echo "⚙️ Setting up environment..."
if [ ! -f ".env" ]; then
    cp .env.example .env
    echo "✅ Created .env file"
fi

echo ""
echo "======================================"
echo "✅ Setup Complete!"
echo "======================================"
echo ""
echo "Run: npm start"
echo "Press 'w' to open in browser"
echo ""
