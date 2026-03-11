@echo off
echo Starting Daily Planner Backend...
start /b npm start
echo Waiting for server to initialize...
timeout /t 5 /nobreak > nul
echo Opening browser...
start http://localhost:5000
echo.
echo Application is running! 
echo Close this window to stop (or use Ctrl+C in the background process).
pause
