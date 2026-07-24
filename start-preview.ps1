##!/usr/bin/env powershell

# Start preview server script for ExamFlex SA
# This script starts the preview server on port 7456

$ErrorActionPreference = "Stop"

function Start-PreviewServer {
    try {
        Write-Host "Starting preview server on port 7456..."
        
        # Set environment variables
        $env:NODE_ENV = "development"
        $env:PORT = "3003"
        $env:PREVIEW_PORT = "7456"
        $env:PREVIEW_AUTO_START = "true"
        
        # Start the preview server
        Write-Host "Starting nest start --watch for preview server..."
        node dist/main.js
        
    } catch {
        Write-Host "Error starting preview server: $($_.Exception.Message)" -ForegroundColor Red
        exit 1
    }
}

# Main script execution
if ($args.Count -eq 0) {
    Start-PreviewServer
} else {
    switch ($args[0].ToLower()) {
        "start" { Start-PreviewServer }
        "stop" { Write-Host "Stopping preview server..." }
        default { Write-Host "Usage: ./start-preview.ps1 [start|stop]" }
    }
}