# CNN Lab - Startup Script
# Launches both backend and frontend servers

Write-Host "🚀 Starting CNN Lab..." -ForegroundColor Green
Write-Host ""

# Get project root (where this script is located)
$ProjectRoot = $PSScriptRoot
if (-not $ProjectRoot) {
    $ProjectRoot = Get-Location
}

Write-Host "📦 Starting Backend Server (FastAPI + PyTorch)..." -ForegroundColor Yellow

# Start backend in new PowerShell window
$backendCmd = "cd '$ProjectRoot\backend'; `$env:PYTHONPATH='$ProjectRoot\backend'; uvicorn app.main:app --reload --port 8000"
Start-Process powershell -ArgumentList "-NoExit", "-Command", $backendCmd

Write-Host "⏳ Waiting for backend to start..." -ForegroundColor Cyan
Start-Sleep -Seconds 3

Write-Host "⚛️  Starting Frontend Server (Vite + React)..." -ForegroundColor Yellow

# Start frontend in new PowerShell window
$frontendCmd = "cd '$ProjectRoot\frontend'; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", $frontendCmd

Write-Host "⏳ Waiting for frontend to start..." -ForegroundColor Cyan
Start-Sleep -Seconds 5

Write-Host ""
Write-Host "✅ CNN Lab is running!" -ForegroundColor Green
Write-Host ""
Write-Host "📍 Backend API:  http://127.0.0.1:8000" -ForegroundColor Cyan
Write-Host "📍 Frontend UI:  http://localhost:5173" -ForegroundColor Cyan
Write-Host ""
Write-Host "🎓 Navigate to Foundations to learn CNN basics, or X-Ray mode to explore a real model!" -ForegroundColor Magenta
Write-Host ""
Write-Host "Press any key to open the frontend in your browser..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

Start-Process "http://localhost:5173"
