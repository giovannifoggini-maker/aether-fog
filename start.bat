@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title AETHER // JARVIS HUD - AVVIO 5.12.0
color 0E

if exist "%~dp0.venv\Scripts\python.exe" (
  "%~dp0.venv\Scripts\python.exe" -c "import sys; raise SystemExit(0 if sys.version_info >= (3,10) else 1)" >nul 2>nul
  if not errorlevel 1 goto RUN_VENV
)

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
goto PYTHON_MISSING

:RUN_VENV
"%~dp0.venv\Scripts\python.exe" launcher.py
goto FINISHED
:RUN_PY
py -3 launcher.py
goto FINISHED
:RUN_PYTHON
python launcher.py
goto FINISHED
:PYTHON_MISSING
echo.
echo Python 3.10 o successivo non trovato. Prima esegui INSTALLA.bat.
set "RC=2"
goto REPORT
:FINISHED
set "RC=%ERRORLEVEL%"
:REPORT
echo.
if "%RC%"=="0" (
  echo AETHER 5.12.0: avvio completato.
) else (
  echo Avvio non completato. Controlla aether-launcher.log e aether-server.log.
  echo Codice errore: %RC%
  pause
)
endlocal & exit /b %RC%
