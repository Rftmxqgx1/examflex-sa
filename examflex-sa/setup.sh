#!/bin/bash

# ExamFlex SA - Complete Setup Script
# Run this script to set up the entire application

echo "=========================================="
echo "  ExamFlex SA - Setup Script"
echo "=========================================="

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}Node.js is not installed. Please install Node.js 18+ first.${NC}"
    exit 1
fi

echo -e "${GREEN}Node.js version: $(node --version)${NC}"

# Setup Backend
echo ""
echo "Setting up Backend..."
cd backend

# Install dependencies
echo "Installing backend dependencies..."
npm install

# Build backend
echo "Building backend..."
npm run build

if [ $? -eq 0 ]; then
    echo -e "${GREEN}Backend built successfully!${NC}"
else
    echo -e "${RED}Backend build failed!${NC}"
    exit 1
fi

cd ..

# Setup Frontend
echo ""
echo "Setting up Frontend..."
cd frontend

# Install dependencies
echo "Installing frontend dependencies..."
npm install

cd ..

# Create environment files if they don't exist
echo ""
echo "Setting up environment files..."

if [ ! -f backend/.env ]; then
    cp backend/.env.example backend/.env
    echo "Created backend/.env from template"
fi

echo ""
echo "=========================================="
echo -e "${GREEN}Setup Complete!${NC}"
echo "=========================================="
echo ""
echo "To start the backend:"
echo "  cd backend"
echo "  npm run start:dev"
echo ""
echo "To start the frontend:"
echo "  cd frontend"
echo "  npx expo start"
echo ""
echo "API will be available at: http://localhost:3000"
echo ""
