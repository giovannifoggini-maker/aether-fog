from __future__ import annotations
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PORT_FILE = ROOT / "aether.port"
PID_FILE = ROOT / "aether.pid"


def main() -> int:
    port = None
    try:
        port = int(PORT_FILE.read_text(encoding="ascii").strip())
    except (OSError, ValueError):
        pass

    if port:
        url = f"http://127.0.0.1:{port}/api/shutdown"
        req = urllib.request.Request(url, data=b"{}", headers={
            "Content-Type": "application/json",
            "Origin": f"http://127.0.0.1:{port}",
            "Host": f"127.0.0.1:{port}",
        }, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=3) as response:
                response.read(1024)
            for _ in range(30):
                try:
                    with urllib.request.urlopen(f"http://127.0.0.1:{port}/api/health", timeout=0.4):
                        pass
                except Exception:
                    break
                time.sleep(0.2)
            print("AETHER server arrestato correttamente.")
            return 0
        except Exception:
            print("Il server non ha risposto al comando di chiusura.")

    # Fallback for a legacy build without /api/shutdown: only terminate a Python
    # listener whose command line points to this exact folder's server.py.
    if os.name == "nt":
        try:
            import base64
            root_ps = str(ROOT).replace("'", "''")
            port_ps = str(port or 0)
            pid_ps = str(PID_FILE).replace("'", "''")
            script = f"""
$ErrorActionPreference = 'SilentlyContinue'
$root = '{root_ps}'
$candidates = @()
if ({port_ps} -gt 0) {{
  $listener = Get-NetTCPConnection -LocalPort {port_ps} -State Listen | Select-Object -First 1
  if ($listener) {{ $candidates += [int]$listener.OwningProcess }}
}}
if (Test-Path '{pid_ps}') {{
  $saved = Get-Content '{pid_ps}' -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($saved -match '^\\d+$') {{ $candidates += [int]$saved }}
}}
foreach ($candidate in ($candidates | Select-Object -Unique)) {{
  $proc = Get-CimInstance Win32_Process -Filter "ProcessId=$candidate"
  if ($proc -and $proc.CommandLine -like '*server.py*' -and $proc.CommandLine -like ('*' + $root + '*')) {{
    Stop-Process -Id $candidate -Force
    exit 0
  }}
}}
exit 2
"""
            encoded = base64.b64encode(script.encode("utf-16le")).decode("ascii")
            result = subprocess.run(["powershell", "-NoProfile", "-EncodedCommand", encoded], capture_output=True, text=True, timeout=8)
            if result.returncode == 0:
                print("Processo AETHER di questa cartella arrestato (compatibilità con versioni precedenti).")
                return 0
        except Exception as exc:
            print(f"Controllo del processo legacy non riuscito: {exc}")
    else:
        try:
            pid = int(PID_FILE.read_text(encoding="ascii").strip())
        except (OSError, ValueError):
            pid = None
        if pid and pid != os.getpid():
            try:
                os.kill(pid, 15)
                print("Processo AETHER arrestato.")
                return 0
            except OSError:
                pass
    print("Nessuna istanza AETHER attiva trovata in questa cartella.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
