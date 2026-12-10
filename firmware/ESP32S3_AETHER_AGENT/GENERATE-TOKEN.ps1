$ErrorActionPreference = 'Stop'
$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
$token = ([BitConverter]::ToString($bytes)).Replace('-', '').ToLowerInvariant()
Write-Host "Token AETHER ESP32-S3 (64 caratteri):" -ForegroundColor Cyan
Write-Host $token
Write-Host "Copia il token in include/secrets.h e nel profilo ESP32 di AETHER. Non pubblicarlo." -ForegroundColor Yellow
