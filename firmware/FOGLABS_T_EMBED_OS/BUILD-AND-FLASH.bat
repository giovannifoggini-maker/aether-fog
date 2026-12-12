@echo off
setlocal EnableExtensions EnableDelayedExpansion
cd /d "%~dp0"
title JARVIS MINI - BUILD AND FLASH LILYGO T-EMBED
color 0E

echo ============================================================
echo   JARVIS MINI - LILYGO T-EMBED BASE / ESP32-S3
echo ============================================================
echo.
echo Firmware JARVIS MINI per T-Embed base (senza CC1101).
echo Non e' destinato alla variante T-Embed CC1101.
echo.

if not exist "include\secrets.h" (
  copy "include\secrets.example.h" "include\secrets.h" >nul
  echo Creato include\secrets.h.
  echo Per il collegamento AETHER inserisci SSID, password e token.
  echo La dashboard locale funziona anche senza Wi-Fi.
  echo Le funzioni remote AETHER restano disattivate finche' non configuri rete e token.
  echo.
  set /p CONFIGURE_WIFI=Vuoi configurare adesso Wi-Fi e token OTA? [S/N]: 
  if /I "!CONFIGURE_WIFI!"=="S" notepad "include\secrets.h"
)

set "APP_ROOT=%~dp0..\.."
set "PY_EXE=%APP_ROOT%\.venv\Scripts\python.exe"
set "PY_PREFIX="
if not exist "%PY_EXE%" (
  where py >nul 2>nul
  if not errorlevel 1 (
    py -3 -c "import sys; raise SystemExit(0 if sys.version_info >= (3,10) else 1)" >nul 2>nul
    if errorlevel 1 goto NO_PYTHON
    set "PY_EXE=py"
    set "PY_PREFIX=-3"
  ) else (
    where python >nul 2>nul
    if errorlevel 1 goto NO_PYTHON
    python -c "import sys; raise SystemExit(0 if sys.version_info >= (3,10) else 1)" >nul 2>nul
    if errorlevel 1 goto NO_PYTHON
    set "PY_EXE=python"
  )
)

call "%PY_EXE%" %PY_PREFIX% -m pip show platformio >nul 2>nul
if errorlevel 1 (
  echo PlatformIO non e' ancora presente. Serve per compilare il firmware.
  set /p INSTALL_PIO=Prima compilazione: installare PlatformIO in questo ambiente Python? [S/N]: 
  if /I not "%INSTALL_PIO%"=="S" goto CANCELLED
  call "%PY_EXE%" %PY_PREFIX% -m pip install --upgrade platformio
  if errorlevel 1 goto BUILD_FAILED
)

echo.
set /p COM_PORT=Inserisci la porta seriale del T-Embed (es. COM7): 
if not defined COM_PORT goto CANCELLED

echo.
echo Compilo e carico FogLabs OS sulla porta %COM_PORT%...
echo La prima compilazione scarica una volta le librerie e il toolchain Espressif.
echo Non scollegare la scheda durante il caricamento.
echo.
call "%PY_EXE%" %PY_PREFIX% -m platformio run -e jarvis_mini_tembed -t upload --upload-port %COM_PORT%
if errorlevel 1 goto FLASH_FAILED

echo.
echo ============================================================
echo   FLASH COMPLETATO - JARVIS MINI
echo   Il display dovrebbe mostrare JARVIS MINI / CONTROL CENTER.
echo ============================================================
pause
exit /b 0

:NO_PYTHON
echo [ERRORE] Python 3.10 o successivo non trovato. Installa Python e riesegui questo file.
start "" "https://www.python.org/downloads/windows/"
pause
exit /b 2

:CANCELLED
echo Operazione annullata. Nessuna scrittura eseguita.
pause
exit /b 3

:BUILD_FAILED
echo [ERRORE] Installazione o compilazione non riuscita. Leggi il messaggio sopra.
pause
exit /b 4

:FLASH_FAILED
echo [ERRORE] Build/flash non riuscito.
echo Se la porta non entra in download mode: tieni premuto BOOT, premi e rilascia RESET, poi rilascia BOOT e riprova.
pause
exit /b 5
