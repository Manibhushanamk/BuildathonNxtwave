@echo off
echo STARTING DEBUG > debug_log.txt
echo Checking Vercel path... >> debug_log.txt
where vercel >> debug_log.txt 2>&1
echo. >> debug_log.txt
echo Checking Login... >> debug_log.txt
call vercel whoami >> debug_log.txt 2>&1
echo. >> debug_log.txt
echo Attempting Deployment... >> debug_log.txt
call vercel --prod --yes >> debug_log.txt 2>&1
echo DONE >> debug_log.txt
