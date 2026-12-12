from pathlib import Path
import hashlib
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
FW = ROOT / "firmware" / "FOGLABS_T_EMBED_OS"
BUILD = FW / ".pio" / "build" / "jarvis_mini_tembed"
OUT = ROOT / "dist" / "jarvis-mini-t-embed-base"
OUT.mkdir(parents=True, exist_ok=True)

required = ["bootloader.bin", "partitions.bin", "firmware.bin"]
for name in required:
    source = BUILD / name
    if not source.is_file():
        raise SystemExit(f"Build output mancante: {source}")

home = Path.home()
boot_candidates = list(home.glob(".platformio/packages/**/boot_app0.bin"))
if not boot_candidates:
    raise SystemExit("boot_app0.bin non trovato nel pacchetto Arduino ESP32 di PlatformIO.")
# Prefer the boot_app0 shipped with the active Arduino-ESP32 framework package.
boot_app0 = next((p for p in boot_candidates if "framework-arduinoespressif32" in str(p)), boot_candidates[0])

for name in required:
    shutil.copy2(BUILD / name, OUT / name)
shutil.copy2(boot_app0, OUT / "boot_app0.bin")

merged = OUT / "JARVIS-MINI-T-EMBED-BASE-full-flash.bin"
cmd = [
    sys.executable, "-m", "esptool", "--chip", "esp32s3", "merge_bin",
    "-o", str(merged), "--flash_mode", "qio", "--flash_size", "16MB", "--flash_freq", "80m",
    "0x0", str(OUT / "bootloader.bin"),
    "0x8000", str(OUT / "partitions.bin"),
    "0xe000", str(OUT / "boot_app0.bin"),
    "0x10000", str(OUT / "firmware.bin"),
]
subprocess.run(cmd, check=True)

flash_bat = r"""@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title JARVIS MINI - FLASH LILYGO T-EMBED BASE
color 0E
echo ================================================
echo   JARVIS MINI - LILYGO T-EMBED BASE
echo ================================================
echo.
if not exist "JARVIS-MINI-T-EMBED-BASE-full-flash.bin" (
  echo [ERRORE] File firmware combinato non trovato.
  pause
  exit /b 2
)
where py >nul 2>nul
if errorlevel 1 (
  echo [ERRORE] Python Launcher non trovato. Installa Python 3 e riprova.
  pause
  exit /b 3
)
py -3 -m pip show esptool >nul 2>nul
if errorlevel 1 (
  echo Installazione esptool...
  py -3 -m pip install esptool
  if errorlevel 1 goto failed
)
set /p COM_PORT=Porta COM del T-Embed (es. COM7): 
if not defined COM_PORT exit /b 4
echo.
echo Flash in corso. Non scollegare il dispositivo.
py -3 -m esptool --chip esp32s3 --port %COM_PORT% --baud 460800 write_flash -z 0x0 "JARVIS-MINI-T-EMBED-BASE-full-flash.bin"
if errorlevel 1 goto failed
echo.
echo Flash completato. La scheda si riavviera' con JARVIS MINI.
pause
exit /b 0
:failed
echo [ERRORE] Flash non riuscito. Riprova in download mode: tieni BOOT, premi e rilascia RESET, poi rilascia BOOT.
pause
exit /b 5
"""
(OUT / "FLASH-PREBUILT-FIRMWARE.bat").write_text(flash_bat, encoding="utf-8")
readme = """JARVIS MINI — LILYGO T-EMBED BASE

1. Collega il T-Embed base con un cavo USB dati.
2. Avvia FLASH-PREBUILT-FIRMWARE.bat.
3. Inserisci la porta COM.
4. Attendi il completamento e non scollegare la scheda.
5. Al primo avvio, segui la procedura Wi-Fi sul display e apri http://192.168.4.1 dal telefono collegato all'AP JARVIS-MINI.

Questa immagine è compilata per T-Embed base (non CC1101/SI4732).
"""
(OUT / "README-FLASH.txt").write_text(readme, encoding="utf-8")
sha = hashlib.sha256(merged.read_bytes()).hexdigest()
(OUT / "SHA256SUMS.txt").write_text(f"{sha}  {merged.name}\n", encoding="utf-8")
print(f"Firmware combinato pronto: {merged} ({merged.stat().st_size} bytes)")
