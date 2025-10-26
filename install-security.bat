@echo off
echo Installing Security Packages...
echo.
cd backend
call npm install
cd ..\frontend
call npm install
cd ..
echo.
echo Security Installation Complete!
echo See SECURITY_SUMMARY.md for details.
pause
