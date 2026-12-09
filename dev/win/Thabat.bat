@echo off
setlocal
rem Opens Thabat as a standalone app window. Looks for Edge, then Chrome, then Brave.
set "APP=%~dp0Thabat.html"
set "B="

for %%P in (
  "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
  "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
  "%LocalAppData%\Microsoft\Edge\Application\msedge.exe"
  "%ProgramFiles%\Google\Chrome\Application\chrome.exe"
  "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
  "%LocalAppData%\Google\Chrome\Application\chrome.exe"
  "%ProgramFiles%\BraveSoftware\Brave-Browser\Application\brave.exe"
  "%LocalAppData%\BraveSoftware\Brave-Browser\Application\brave.exe"
) do (
  if not defined B if exist %%P set "B=%%~P"
)

rem Start the small local helper used to find mosques on mawaqit.net (hidden, closes itself when idle)
if exist "%~dp0Thabat-Helper.ps1" start "" /min powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0Thabat-Helper.ps1"

rem Start the video library server if it has been set up (it exits by itself if already running)
if exist "%LOCALAPPDATA%\Thabat\library.json" if exist "%~dp0Thabat-Library.ps1" start "" /min powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0Thabat-Library.ps1"

rem 3.168: open the window where it was last time (the helper keeps its place and size in win.txt)
set "WIN=--window-size=1320,860"
if exist "%LOCALAPPDATA%\Thabat\win.txt" for /f "usebackq tokens=1-5" %%a in ("%LOCALAPPDATA%\Thabat\win.txt") do (
  if "%%e"=="1" (set "WIN=--start-maximized --window-position=%%a,%%b") else (set "WIN=--window-position=%%a,%%b --window-size=%%c,%%d")
)

rem 3.224.2: always open in the same browser profile. Without this, Chrome opens the app in the
rem profile of the last browser window used, where Thabat's data does not exist (the app looked empty).
rem The profile is chosen once (the one holding the most Thabat data) and kept in profile.txt;
rem delete that file to choose again.
set "UD="
if defined B if /i not "%B:\Microsoft\Edge\=%"=="%B%" set "UD=%LOCALAPPDATA%\Microsoft\Edge\User Data"
if defined B if /i not "%B:\Google\Chrome\=%"=="%B%" set "UD=%LOCALAPPDATA%\Google\Chrome\User Data"
if defined B if /i not "%B:\BraveSoftware\=%"=="%B%" set "UD=%LOCALAPPDATA%\BraveSoftware\Brave-Browser\User Data"
set "PF=%LOCALAPPDATA%\Thabat\profile.txt"
set "PROF="
if defined UD if exist "%PF%" set /p PROF=<"%PF%"
if defined PROF if not exist "%UD%\%PROF%\" (
  set "PROF="
  del "%PF%" >nul 2>&1
)
set "BEST=0"
if defined UD if not defined PROF if exist "%UD%\" for /d %%D in ("%UD%\*") do if exist "%%~D\IndexedDB\file__0.indexeddb.leveldb\" call :thbsize "%%~D"
if defined PROF if not exist "%PF%" (
  if not exist "%LOCALAPPDATA%\Thabat\" mkdir "%LOCALAPPDATA%\Thabat"
  > "%PF%" echo %PROF%
)
set "PFLAG="
if defined PROF set PFLAG=--profile-directory="%PROF%"

if defined B (
  start "" "%B%" %PFLAG% --app="%APP%" %WIN% --autoplay-policy=no-user-gesture-required
) else (
  rem No Edge/Chrome found: open with the default browser
  start "" "%APP%"
)
endlocal
exit /b

rem Adds up the size of one profile's Thabat database (file:// IndexedDB) and keeps the largest
:thbsize
set /a S=0
for %%f in ("%~1\IndexedDB\file__0.indexeddb.leveldb\*") do set /a S+=%%~zf
if %S% GTR %BEST% (
  set "BEST=%S%"
  set "PROF=%~nx1"
)
exit /b
