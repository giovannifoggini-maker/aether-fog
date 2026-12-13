@echo off
setlocal EnableExtensions EnableDelayedExpansion
cd /d "%~dp0"
title JARVIS MINI - GENERA BIN LILYGO T-EMBED BASE
color 0E
set "ROOT=%~dp0"
set "FW_DIR=%ROOT%firmware\FOGLABS_T_EMBED_OS"
set "BIN_DIR=%ROOT%dist\jarvis-mini-t-embed-base"
set "PY_CMD="

echo ============================================================
echo   JARVIS MINI - GENERAZIONE BIN PER LILYGO T-EMBED BASE
echo ============================================================
echo.
echo Questo script COMPILA il firmware reale e genera un full-flash .bin.
echo Target: T-Embed base, NON T-Embed CC1101.
echo La prima esecuzione scarica toolchain e librerie da Internet.
echo.

if not exist "%FW_DIR%\platformio.ini" (
  echo [ERRORE] Progetto firmware non trovato: %FW_DIR%
  goto :failed
)

where py >nul 2>nul
if not errorlevel 1 (
  set "PY_CMD=py -3"
) else (
  where python >nul 2>nul
  if not errorlevel 1 set "PY_CMD=python"
)
if not defined PY_CMD (
  echo [ERRORE] Python 3.10 o successivo non trovato.
  echo Installa Python 3 e seleziona l'opzione Add Python to PATH.
  start "" "https://www.python.org/downloads/windows/"
  goto :failed
)

%PY_CMD% -c "import sys; raise SystemExit(0 if sys.version_info >= (3,10) else 1)"
if errorlevel 1 (
  echo [ERRORE] Serve Python 3.10 o successivo.
  goto :failed
)

if not exist "%FW_DIR%\include\secrets.h" (
  copy "%FW_DIR%\include\secrets.example.h" "%FW_DIR%\include\secrets.h" >nul
  if errorlevel 1 goto :failed
  echo Creato secrets.h con valori vuoti e provisioning locale.
)

%PY_CMD% -m pip show platformio >nul 2>nul
if errorlevel 1 (
  echo Installazione PlatformIO...
  %PY_CMD% -m pip install --upgrade platformio
  if errorlevel 1 goto :failed
)

%PY_CMD% -m pip show esptool >nul 2>nul
if errorlevel 1 (
  echo Installazione esptool...
  %PY_CMD% -m pip install esptool==4.8.1
  if errorlevel 1 goto :failed
)

echo.
echo [1/2] Compilazione firmware ESP32-S3...
%PY_CMD% -m platformio run -d "%FW_DIR%" -e jarvis_mini_tembed
if errorlevel 1 goto :failed

echo.
echo [2/2] Creazione immagine full-flash e checksum...
%PY_CMD% "%ROOT%scripts\package_tembed_firmware.py"
if errorlevel 1 goto :failed

if not exist "%BIN_DIR%\JARVIS-MINI-T-EMBED-BASE-full-flash.bin" (
  echo [ERRORE] La compilazione non ha prodotto il file .bin atteso.
  goto :failed
)

echo.
echo ============================================================
echo   BIN GENERATO CORRETTAMENTE
echo ============================================================
echo.
echo File:
echo %BIN_DIR%\JARVIS-MINI-T-EMBED-BASE-full-flash.bin
echo.
echo SHA-256:
type "%BIN_DIR%\SHA256SUMS.txt"
echo.
echo Per installarlo, apri la cartella dist\jarvis-mini-t-embed-base
echo e avvia FLASH-PREBUILT-FIRMWARE.bat.
echo Nessuna scrittura USB e' stata eseguita da questo script.
start "" explorer "%BIN_DIR%"
pause
exit /b 0

:failed
echo.
echo [ERRORE] BIN non generato. Leggi il messaggio precedente.
echo Il sorgente non e' stato scritto sulla scheda.
pause
exit /b 1
