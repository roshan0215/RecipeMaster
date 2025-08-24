@echo off
echo Starting RecipeMaster MVP...
echo.
echo Make sure you have set your GEMINI_API_KEY in the .env file!
echo Get your API key from: https://makersuite.google.com/app/apikey
echo.
echo Starting backend server on port 5000...
start "Backend" cmd /k "cd /d %~dp0 && npm run server"
timeout /t 3 /nobreak >nul
echo Starting frontend server on port 3000...
start "Frontend" cmd /k "cd /d %~dp0 && npm run dev"
echo.
echo Both servers are starting...
echo Frontend: http://localhost:3000
echo Backend: http://localhost:5000
echo.
pause
