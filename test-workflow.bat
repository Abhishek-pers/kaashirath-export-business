@echo off
echo ==================================================
echo   Kaashirath Export Business - Quote Workflow Test
echo ==================================================
echo.
echo This script will help you test the complete quote workflow
echo using two different browser instances with different users.
echo.
echo Instructions:
echo 1. This will start the development server on port 3000
echo 2. Open two browser windows:
echo    - Window 1: Client user (john.smith@example.com / client123)  
echo    - Window 2: Admin user (admin@kaashirath.com / admin123)
echo.
echo Test Flow:
echo Client Window: Submit quote request via /contact form
echo Admin Window: Process quote at /admin/quotes and send proforma
echo.
pause
echo.
echo Starting development server...
echo Go to: http://localhost:3000
echo.
npm run dev
