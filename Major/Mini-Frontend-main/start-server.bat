@echo off
echo Starting Complaint Management System...
echo.
echo Features:
echo - MongoDB database
echo - Automatic government department routing
echo - Admin panel for complaint management
echo - User registration and authentication
echo.
echo Make sure you have Node.js and MongoDB installed!
echo.

cd backend

echo Installing dependencies...
call npm install

echo.
echo Starting server...
echo Server will be available at: http://localhost:3000
echo Press Ctrl+C to stop the server
echo.

call npm start

pause
