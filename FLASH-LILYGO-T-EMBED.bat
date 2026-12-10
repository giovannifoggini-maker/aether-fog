@echo off
setlocal
cd /d "%~dp0"
title FOGLABS OS - FLASH LILYGO T-EMBED
if not exist "firmware\FOGLABS_T_EMBED_OS\BUILD-AND-FLASH.bat" (
  echo [ERRORE] Firmware FogLabs OS non trovato.
  pause
  exit /b 2
)
call "firmware\FOGLABS_T_EMBED_OS\BUILD-AND-FLASH.bat"
exit /b %errorlevel%
