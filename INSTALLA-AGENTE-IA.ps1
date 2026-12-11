$ErrorActionPreference = 'Stop'
Write-Host ''
Write-Host 'AETHER / JARVIS - INSTALLAZIONE AGENTE IA LOCALE' -ForegroundColor Cyan
Write-Host 'Ollama viene installato dal canale ufficiale. Nessuna API key richiesta.' -ForegroundColor Gray

$ollama = Get-Command ollama -ErrorAction SilentlyContinue
if (-not $ollama) {
    Write-Host '[1/3] Ollama non trovato: avvio lo script di installazione ufficiale...' -ForegroundColor Yellow
    try {
        $installer = Invoke-RestMethod -Uri 'https://ollama.com/install.ps1'
        Invoke-Expression $installer
    } catch {
        Write-Host ('Installazione automatica non riuscita: ' + $_.Exception.Message) -ForegroundColor Red
        Write-Host 'Apri https://ollama.com/download/windows e installa Ollama, poi riesegui questo file.' -ForegroundColor Yellow
        exit 2
    }
    $env:PATH += ';' + (Join-Path $env:LOCALAPPDATA 'Programs\Ollama')
    $ollama = Get-Command ollama -ErrorAction SilentlyContinue
}

if (-not $ollama) {
    $candidate = Join-Path $env:LOCALAPPDATA 'Programs\Ollama\ollama.exe'
    if (Test-Path $candidate) { $ollama = Get-Item $candidate }
}
if (-not $ollama) {
    Write-Host 'Ollama risulta installato ma il comando non e’ ancora disponibile.' -ForegroundColor Red
    Write-Host 'Chiudi e riapri la sessione Windows, poi riesegui INSTALLA-AGENTE-IA.bat.' -ForegroundColor Yellow
    exit 3
}

$ollamaPath = if ($ollama.Source) { $ollama.Source } elseif ($ollama.FullName) { $ollama.FullName } else { $null }
if (-not $ollamaPath) { throw 'Percorso ollama.exe non individuato.' }

Write-Host '[2/3] Verifica installazione Ollama...' -ForegroundColor Yellow
& $ollamaPath --version
if ($LASTEXITCODE -ne 0) { throw 'Il comando Ollama non risponde correttamente.' }

Write-Host '[3/3] Avvio Ollama...' -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri 'http://127.0.0.1:11434/api/version' -TimeoutSec 3
    Write-Host ('Ollama gia’ attivo · versione ' + $health.version) -ForegroundColor Green
} catch {
    Start-Process -FilePath $ollamaPath -ArgumentList 'serve' -WindowStyle Hidden
    $ready = $false
    for ($i = 0; $i -lt 24; $i++) {
        Start-Sleep -Milliseconds 500
        try { $health = Invoke-RestMethod -Uri 'http://127.0.0.1:11434/api/version' -TimeoutSec 2; $ready = $true; break } catch {}
    }
    if (-not $ready) { throw 'Ollama installato ma non si avvia. Apri Ollama dal menu Start e riprova.' }
}
Write-Host ''
Write-Host 'AGENTE IA INSTALLATO E RAGGIUNGIBILE.' -ForegroundColor Green
Write-Host 'Ora avvia AETHER/JARVIS con AVVIA-JARVIS.bat.' -ForegroundColor Cyan
Write-Host 'Apri CONNESSIONE AI > AGENTE IA WINDOWS > SCARICA MODELLO.' -ForegroundColor Cyan
Write-Host 'Modello predefinito: Qwen 3 4B (circa 2,5 GB). Per PC meno potenti scegli Qwen 3 1,7B.' -ForegroundColor Gray
