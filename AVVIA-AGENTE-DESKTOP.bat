@echo off
setlocal
cd /d "%~dp0"
title JARVIS // FOG DESKTOP AGENT
color 0E
where py >nul 2>nul
if not errorlevel 1 (
  py -3 -c "import sys; raise SystemExit(0 if sys.version_info >= (3,10) else 1)" >nul 2>nul
  if not errorlevel 1 goto RUN_PY
)
where python >nul 2>nul
if not errorlevel 1 (
  python -c "import sys; raise SystemExit(0 if sys.version_info >= (3,10) else 1)" >nul 2>nul
  if not errorlevel 1 goto RUN_PYTHON
)
echo Python 3.10 o successivo non trovato. Esegui prima INSTALLA.bat.
pause
exit /b 2
:RUN_PY
py -3 -u desktop_agent.py
goto END
:RUN_PYTHON
python -u desktop_agent.py
:END
endlocal
