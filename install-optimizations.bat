@echo off
echo ========================================
echo  SkillSwap Performance Optimization
echo  Installation Script
echo ========================================
echo.

echo [1/4] Installing Backend Dependencies...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Backend installation failed!
    pause
    exit /b 1
)
echo ✓ Backend dependencies installed
echo.

echo [2/4] Installing Frontend Dependencies...
cd ..\frontend
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Frontend installation failed!
    pause
    exit /b 1
)
echo ✓ Frontend dependencies installed
echo.

echo [3/4] Building Frontend...
call npm run build
if %errorlevel% neq 0 (
    echo ERROR: Frontend build failed!
    pause
    exit /b 1
)
echo ✓ Frontend built successfully
echo.

echo [4/4] Running Bundle Analysis...
call npm run build:analyze
echo ✓ Bundle analysis complete
echo.

cd ..

echo ========================================
echo  Installation Complete! ✓
echo ========================================
echo.
echo Next Steps:
echo 1. Configure backend/.env (add REDIS_URL if using Redis)
echo 2. Start backend: cd backend ^&^& npm run dev
echo 3. Start frontend: cd frontend ^&^& npm run dev
echo 4. Run Lighthouse audit in Chrome DevTools
echo.
echo Documentation:
echo - OPTIMIZATION_SUMMARY.md - Overview
echo - OPTIMIZATION_SETUP.md - Detailed setup
echo - QUICK_REFERENCE.md - Quick commands
echo.
pause
