@echo off
echo Deploying to Vercel...
call npx -y vercel --prod
echo.
echo Deployment command finished. Press any key to exit.
pause
