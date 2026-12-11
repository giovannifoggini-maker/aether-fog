@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title AETHER JARVIS 5.17.1 - Installazione
color 0E
set "APP_DIR=%CD%"
set "VENV_PY=%APP_DIR%\.venv\Scripts\python.exe"
set "TARGET=%USERPROFILE%\Desktop\AETHER JARVIS HUD.lnk"
set "PY_KIND="

echo ============================================================
echo   AETHER // JARVIS 5.17.1 - INSTALLAZIONE FOGLABS
echo ============================================================
echo.
echo [1/5] Cerco Python 3.10 o successivo...

if exist "%VENV_PY%" (
  "%VENV_PY%" -c "import sys; raise SystemExit(0 if sys.version_info >= (3,10) else 1)" >nul 2>nul
  if not errorlevel 1 goto VENV_READY
  echo Ambiente locale non valido: lo ricreo.
  rmdir /s /q "%APP_DIR%\.venv" >nul 2>nul
)

where py >nul 2>nul
if not errorlevel 1 (
  py -3 -c "import sys; raise SystemExit(0 if sys.version_info >= (3,10) else 1)" >nul 2>nul
  if not errorlevel 1 set "PY_KIND=py"
)
if not defined PY_KIND (
  where python >nul 2>nul
  if not errorlevel 1 (
    python -c "import sys; raise SystemExit(0 if sys.version_info >= (3,10) else 1)" >nul 2>nul
    if not errorlevel 1 set "PY_KIND=python"
  )
)
if not defined PY_KIND goto INSTALL_PYTHON_MANAGER

goto CREATE_VENV

:INSTALL_PYTHON_MANAGER
echo Python non trovato. Provo a installare il gestore ufficiale Python...
where winget >nul 2>nul
if errorlevel 1 goto PYTHON_MANUAL
winget install 9NQ7512CXL7T -e --accept-package-agreements --accept-source-agreements --disable-interactivity
if errorlevel 1 goto PYTHON_MANUAL
rem Refresh common per-user command locations for this installer process.
set "PATH=%PATH%;%LOCALAPPDATA%\Microsoft\WindowsApps;%LOCALAPPDATA%\Python\bin"
where pymanager >nul 2>nul
if not errorlevel 1 (
  echo Installo il runtime Python 3.13...
  pymanager install 3.13
  if errorlevel 1 goto PYTHON_MANUAL
  set "PY_KIND=pymanager"
  goto CREATE_VENV
)
where py >nul 2>nul
if not errorlevel 1 (
  py install 3.13
  if not errorlevel 1 (
    set "PY_KIND=py"
    goto CREATE_VENV
  )
)
goto PYTHON_MANUAL

:CREATE_VENV
echo.
echo [2/5] Creo l'ambiente Python isolato nella cartella AETHER...
if "%PY_KIND%"=="pymanager" (
  pymanager exec -V:3.13 -m venv "%APP_DIR%\.venv"
) else if "%PY_KIND%"=="py" (
  py -3 -m venv "%APP_DIR%\.venv"
) else (
  python -m venv "%APP_DIR%\.venv"
)
if errorlevel 1 goto INSTALL_FAILED
if not exist "%VENV_PY%" goto INSTALL_FAILED

:VENV_READY
echo.
echo [3/5] Verifico Python e pip...
"%VENV_PY%" -c "import sys; print('Python',sys.version.split()[0]); raise SystemExit(0 if sys.version_info >= (3,10) else 1)"
if errorlevel 1 goto INSTALL_FAILED
"%VENV_PY%" -m ensurepip --upgrade >nul 2>nul

echo [4/5] Configurazione audio...
echo [OK] Nessun componente vocale aggiuntivo verra' installato.
echo AETHER usera' soltanto le voci gia' presenti in Windows o nel browser.

echo.
echo [5/5] Creo il collegamento sul Desktop...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$w=New-Object -ComObject WScript.Shell; $s=$w.CreateShortcut($env:TARGET); $s.TargetPath=(Join-Path $env:APP_DIR 'AVVIA-JARVIS.bat'); $s.WorkingDirectory=$env:APP_DIR; $s.IconLocation=(Join-Path $env:APP_DIR 'icon.ico'); $s.Description='AETHER JARVIS HUD - FogLabs'; $s.Save()" >nul 2>nul
if exist "%TARGET%" (
  echo [OK] Collegamento AETHER creato sul Desktop.
) else (
  echo [AVVISO] Collegamento non creato; puoi avviare AVVIA-JARVIS.bat manualmente.
)
echo.
echo INSTALLAZIONE COMPLETATA. Nessun pacchetto TTS aggiuntivo installato.
echo Avvia AETHER dal Desktop o da AVVIA-JARVIS.bat.
echo Llama 3.2 scarica i pesi al primo avvio: servono Internet, Edge/Chrome aggiornati e una GPU compatibile WebGPU.
pause
exit /b 0

:PYTHON_MANUAL
echo.
echo [ERRORE] Non sono riuscito a installare Python automaticamente.
echo Apro la pagina ufficiale Python: scegli Python Install Manager, installalo, poi riesegui INSTALLA.bat.
start "" "https://www.python.org/downloads/windows/"
pause
exit /b 2

:INSTALL_FAILED
echo.
echo [ERRORE] Non riesco a creare l'ambiente Python.
echo Estrai tutta la ZIP in una cartella scrivibile, ad esempio Documenti\AETHER, e riesegui INSTALLA.bat.
pause
exit /b 3
