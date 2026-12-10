@echo off
setlocal
cd /d "%~dp0"
set "AETHER_NO_BROWSER=1"
where py >nul 2>nul
if not errorlevel 1 (
  py -3.13 -u server.py >> aether-server.log 2>&1
  if not errorlevel 1 goto :done
  py -3 -u server.py >> aether-server.log 2>&1
  if not errorlevel 1 goto :done
)
where python >nul 2>nul
if not errorlevel 1 python -u server.py >> aether-server.log 2>&1
:done
endlocal
