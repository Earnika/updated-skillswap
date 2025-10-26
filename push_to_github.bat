@echo off
echo Configuring Git...
git config user.name "Earnika"
git config user.email "yernkiyernika@gmail.com"

echo.
echo Committing changes...
git commit -m "Initial commit: SkillSwap Network MERN application"

echo.
echo Renaming branch to main...
git branch -M main

echo.
echo Pushing to GitHub...
git push -u origin main

echo.
echo Done!
pause
