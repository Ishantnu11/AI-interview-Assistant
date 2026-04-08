@echo off
echo Starting AI Interview Simulator...

:: Start Backend in a new window
start "Interview Backend" cmd /k "cd backend && venv\Scripts\activate && uvicorn main:app --reload"

:: Start Frontend in a new window
start "Interview Frontend" cmd /k "cd frontend && npm run dev"

echo Both services are starting in separate windows.
pause
