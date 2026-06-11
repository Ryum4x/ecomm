# Start backend + frontend for local testing (Windows PowerShell)
# Usage: .\scripts\start-local.ps1

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$backend = Join-Path $root "backend"
$frontend = Join-Path $root "frontend"

$python = "python"
if (Test-Path "C:\Users\My Tech\AppData\Local\Python\pythoncore-3.14-64\python.exe") {
    $python = "C:\Users\My Tech\AppData\Local\Python\pythoncore-3.14-64\python.exe"
}

Write-Host "=== E-Shop local dev ===" -ForegroundColor Cyan

if (-not (Test-Path (Join-Path $backend ".env.local"))) {
    Copy-Item (Join-Path $backend ".env.example") (Join-Path $backend ".env.local")
    Write-Host "Created backend/.env.local (SQLite mode)"
}

Push-Location $backend
& $python manage.py migrate
& $python manage.py seed_demo
Pop-Location

Write-Host ""
Write-Host "Starting backend on http://127.0.0.1:8000" -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backend'; & '$python' manage.py runserver 127.0.0.1:8000"

Start-Sleep -Seconds 2

Write-Host "Starting frontend on http://127.0.0.1:5173" -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$frontend'; npm run dev"

Write-Host ""
Write-Host "Login with:" -ForegroundColor Yellow
Write-Host "  username: admin"
Write-Host "  password: admin-change-me"
Write-Host ""
Write-Host "Open: http://127.0.0.1:5173/login"
