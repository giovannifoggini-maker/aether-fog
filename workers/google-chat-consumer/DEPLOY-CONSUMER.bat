@echo off
setlocal
cd /d "%~dp0"
title JARVIS - Installazione consumer Google Chat

echo ============================================================
echo   JARVIS PRIME - DEPLOY WORKER ASINCRONO GOOGLE CHAT
echo ============================================================
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js non e' installato su questo PC.
  echo Installa Node.js LTS dal sito ufficiale https://nodejs.org/ e riapri questo file.
  echo.
  pause
  exit /b 1
)

set /p DBID=Incolla il Database ID di aether-prime (D1 > aether-prime > Settings):
if "%DBID%"=="" (
  echo Database ID vuoto. Operazione annullata.
  pause
  exit /b 1
)

powershell -NoProfile -ExecutionPolicy Bypass -Command "$template = Get-Content -Raw 'wrangler.template.jsonc'; $template = $template.Replace('__GOOGLE_DB_DATABASE_ID__', '%DBID%'); [System.IO.File]::WriteAllText('wrangler.jsonc', $template, (New-Object System.Text.UTF8Encoding($false)))"
if errorlevel 1 (
  echo Non riesco a generare wrangler.jsonc.
  pause
  exit /b 1
)

echo.
echo Si aprira' il browser per autorizzare Wrangler su Cloudflare.
echo Accedi con lo stesso account Cloudflare che ospita jarvis-6c5.
echo.
call npx --yes wrangler@latest login
if errorlevel 1 (
  echo Accesso Cloudflare non riuscito.
  pause
  exit /b 1
)

echo.
echo Deploy del consumer Worker in corso...
call npx --yes wrangler@latest deploy --config wrangler.jsonc
if errorlevel 1 (
  echo.
  echo Deploy non riuscito. Controlla che la Queue jarvis-google-chat-jobs esista
  echo e che il Database ID inserito appartenga ad aether-prime.
  pause
  exit /b 1
)

echo.
echo Deploy completato. Ora configura i due Secrets Worker seguendo
 echo ATTIVA-GOOGLE-CHAT-QUEUE-5.24.5.md nella cartella principale del progetto.
echo.
pause
