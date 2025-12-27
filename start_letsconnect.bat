@echo off
echo Starting LetsConnect Server...
start "LetsConnect Server" cmd /k "cd server && npm start"

echo Starting LetsConnect Client...
start "LetsConnect Client" cmd /k "cd client && npm run dev"

echo Done! app should be running at http://localhost:5173
pause
