@echo off
setlocal
cd /d "%~dp0"
where pio >nul 2>nul
if errorlevel 1 (
  echo PlatformIO CLI non trovato.
  echo Apri questa cartella in VS Code con PlatformIO installato e compila l'ambiente esp32s3.
  pause
  exit /b 1
)
pio run -e esp32s3
if errorlevel 1 (
  echo Build non riuscita. Leggi il log qui sopra.
  pause
  exit /b 1
)
echo Build completata. I file binari sono in .pio\build\esp32s3\
explorer "%~dp0.pio\build\esp32s3"
pause
