@echo off
setlocal
cd /d "%~dp0"
title AETHER JARVIS - Installazione agente IA locale
color 0E
echo ============================================================
echo   AETHER / JARVIS - AGENTE IA LOCALE WINDOWS
echo ============================================================
echo.
echo Questo programma installa Ollama dal sito ufficiale e prepara il motore locale.
echo Il modello Qwen 3 verra' scaricato dal pannello CONNESSIONE AI di JARVIS.
echo Nessuna API key o account Gemini e' necessario.
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0INSTALLA-AGENTE-IA.ps1"
set "RESULT=%ERRORLEVEL%"
echo.
if not "%RESULT%"=="0" echo Installazione non completata. Segui il messaggio riportato sopra.
pause
exit /b %RESULT%
