@echo off
setlocal
cd /d "%~dp0"
title JARVIS MINI - LILYGO T-EMBED BASE
if not exist "firmware\FOGLABS_T_EMBED_OS\BUILD-AND-FLASH.bat" (
  echo [ERRORE] Progetto firmware JARVIS MINI non trovato.
  pause
  exit /b 2
)
call "firmware\FOGLABS_T_EMBED_OS\BUILD-AND-FLASH.bat"
exit /b %errorlevel%
