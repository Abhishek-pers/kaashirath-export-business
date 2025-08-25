Write-Host "====================================================" -ForegroundColor Cyan
Write-Host "  Kaashirath Export Business - Quote Workflow Test" -ForegroundColor Cyan  
Write-Host "====================================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "🔧 Test Setup Options:" -ForegroundColor Yellow
Write-Host "1. Single instance (same port, different browser windows)"
Write-Host "2. Dual instances (different ports)"
Write-Host "3. View test scenarios guide"
Write-Host ""

$choice = Read-Host "Select option (1-3)"

switch($choice) {
    "1" {
        Write-Host ""
        Write-Host "🚀 Starting single instance on port 3000..." -ForegroundColor Green
        Write-Host ""
        Write-Host "📋 Test Instructions:" -ForegroundColor Yellow
        Write-Host "1. Browser Window 1: http://localhost:3000 (Client login)"
        Write-Host "   Login: client@example.com / client123"
        Write-Host ""
        Write-Host "2. Browser Window 2: http://localhost:3000 (Admin login - use incognito/private)"
        Write-Host "   Login: admin@kaashirath.com / admin123"
        Write-Host ""
        Write-Host "3. Client: Submit quote via /contact form"
        Write-Host "4. Admin: Process quote at /admin/quotes"
        Write-Host ""
        Read-Host "Press Enter to start server..."
        npm run dev
    }
    "2" {
        Write-Host ""
        Write-Host "🚀 Starting dual instances..." -ForegroundColor Green
        Write-Host ""
        Write-Host "This will open two terminals:"
        Write-Host "- Terminal 1: Client instance (port 3001)"
        Write-Host "- Terminal 2: Admin instance (port 3002)"
        Write-Host ""
        Write-Host "📋 Test URLs:" -ForegroundColor Yellow
        Write-Host "Client: http://localhost:3001 (client@example.com / client123)"
        Write-Host "Admin:  http://localhost:3002 (admin@kaashirath.com / admin123)"
        Write-Host ""
        Read-Host "Press Enter to start both instances..."
        
        # Start client instance in new window
        Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; Write-Host 'CLIENT INSTANCE - PORT 3001' -ForegroundColor Blue; npm run dev:client"
        
        # Start admin instance in new window  
        Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; Write-Host 'ADMIN INSTANCE - PORT 3002' -ForegroundColor Red; npm run dev:admin"
        
        Write-Host ""
        Write-Host "✅ Both instances starting in separate windows!" -ForegroundColor Green
        Write-Host ""
        Write-Host "🔗 Quick Links:"
        Write-Host "Client Login: http://localhost:3001/login"  
        Write-Host "Admin Login:  http://localhost:3002/login"
        Write-Host ""
        Read-Host "Press Enter to close this window..."
    }
    "3" {
        Write-Host ""
        Write-Host "📖 Opening test scenarios guide..." -ForegroundColor Green
        if (Test-Path "TEST_SCENARIOS.md") {
            notepad "TEST_SCENARIOS.md"
        } else {
            Write-Host "TEST_SCENARIOS.md not found in current directory" -ForegroundColor Red
        }
        
        if (Test-Path "TESTING_GUIDE.md") {
            notepad "TESTING_GUIDE.md" 
        } else {
            Write-Host "TESTING_GUIDE.md not found in current directory" -ForegroundColor Red
        }
    }
    default {
        Write-Host "Invalid option. Please run the script again." -ForegroundColor Red
    }
}
