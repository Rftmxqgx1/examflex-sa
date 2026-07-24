# PowerShell script to start ExamFlex SA server
$ErrorActionPreference = "Stop"

# Stop any existing node processes
Write-Host "Stopping any existing Node processes..."
$allNodeProcs = Get-Process -Name "node" -ErrorAction SilentlyContinue
if ($allNodeProcs) {
    $allNodeProcs | Stop-Process -Force -ErrorAction SilentlyContinue
    Write-Host "Stopped $($allNodeProcs.Count) node processes"
}

# Build the project
Write-Host "Building Nest project..."
npx nest build

# Start the server
$env:PORT = "3003"
$env:DB_SYNCHRONIZE = "true"
$env:NODE_ENV = "production"

Write-Host "Starting ExamFlex SA server on port 3003..."
node dist/main.js