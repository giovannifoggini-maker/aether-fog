@echo off
setlocal
cd /d "%~dp0"
title AETHER // CHIUSURA SICURA
where py >nul 2>nul
if not errorlevel 1 (
  py -3.13 stop.py
  if not errorlevel 1 goto STOP_DONE
  py -3 stop.py
  goto STOP_DONE
)
python stop.py
:STOP_DONE
echo.
echo Server AETHER arrestato. Puoi chiudere la scheda del browser.
echo Nessun motore AI locale deve essere chiuso.
pause
endlocal
