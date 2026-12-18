from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent
BUILD_ID = "5.25.0-INTERACTIVE-VOICE-PRIME-MORSE-VISION"
PORT_FILE = ROOT / "aether.port"
SERVER_LOG = ROOT / "aether-server.log"


def say(message: str) -> None:
    print(message, flush=True)


def request_json(url: str, timeout: float = 2.0) -> dict:
    request = urllib.request.Request(url, headers={"Accept": "application/json"}, method="GET")
    with urllib.request.urlopen(request, timeout=timeout) as response:
        result = json.loads(response.read(1024 * 1024).decode("utf-8", errors="replace"))
    if not isinstance(result, dict):
        raise RuntimeError("Risposta del server non riconosciuta.")
    return result


def existing_instance() -> str | None:
    try:
        port = int(PORT_FILE.read_text(encoding="ascii").strip())
        if not 1 <= port <= 65535:
            return None
        url = f"http://127.0.0.1:{port}"
        health = request_json(url + "/api/health")
        if health.get("build") == BUILD_ID and health.get("ok") is True:
            return url + "/"
        # Close an older AETHER build cleanly before replacing it.
        try:
            payload = b"{}"
            req = urllib.request.Request(url + "/api/shutdown", data=payload,
                headers={"Content-Type": "application/json", "Origin": url}, method="POST")
            urllib.request.urlopen(req, timeout=2).read()
            for _ in range(20):
                try:
                    request_json(url + "/api/health", timeout=0.5)
                except Exception:
                    break
                time.sleep(0.2)
        except Exception:
            pass
    except Exception:
        pass
    PORT_FILE.unlink(missing_ok=True)
    return None



def start_server() -> tuple[subprocess.Popen, str]:
    PORT_FILE.unlink(missing_ok=True)
    env = os.environ.copy()
    env["AETHER_NO_BROWSER"] = "1"
    flags = 0
    if os.name == "nt":
        flags = (getattr(subprocess, "DETACHED_PROCESS", 0x00000008)
                 | getattr(subprocess, "CREATE_NEW_PROCESS_GROUP", 0x00000200))
    log = SERVER_LOG.open("a", encoding="utf-8", errors="replace")
    log.write(f"\n--- AETHER launcher {BUILD_ID} · {time.strftime('%Y-%m-%d %H:%M:%S')} ---\n")
    log.flush()
    process = subprocess.Popen([sys.executable, "-u", str(ROOT / "server.py")],
        cwd=ROOT, env=env, stdin=subprocess.DEVNULL, stdout=log,
        stderr=subprocess.STDOUT, creationflags=flags)
    say("[1/2] Avvio del server AETHER...")
    deadline = time.time() + 35
    while time.time() < deadline:
        if process.poll() is not None:
            log.close()
            try:
                tail = "\n".join(SERVER_LOG.read_text(encoding="utf-8", errors="replace").splitlines()[-18:])
            except OSError:
                tail = ""
            say("[ERRORE] Il server AETHER si è chiuso durante l'avvio.")
            if tail:
                say(tail)
            raise SystemExit(2)
        try:
            port = int(PORT_FILE.read_text(encoding="ascii").strip())
            url = f"http://127.0.0.1:{port}/"
            health = request_json(url.rstrip("/") + "/api/health", timeout=1.5)
            if health.get("build") == BUILD_ID and health.get("ok") is True:
                log.close()
                return process, url
        except Exception:
            pass
        time.sleep(0.5)
    log.close()
    raise SystemExit(f"Timeout avvio AETHER. Controlla {SERVER_LOG}.")


def open_browser(url: str) -> None:
    say("[2/2] Apro AETHER nel browser...")
    if os.name == "nt":
        local = Path(os.environ.get("LOCALAPPDATA", ""))
        # Prefer Microsoft Edge: it can expose Microsoft Natural/Online voices
        # through the built-in SpeechSynthesis API without installing a TTS package.
        candidates = [
            local / "Microsoft/Edge/Application/msedge.exe",
            Path(os.environ.get("ProgramFiles", r"C:\Program Files")) / "Microsoft/Edge/Application/msedge.exe",
            Path(os.environ.get("ProgramFiles(x86)", r"C:\Program Files (x86)")) / "Microsoft/Edge/Application/msedge.exe",
        ]
        for command in ("msedge.exe", "msedge"):
            located = shutil.which(command)
            if located:
                candidates.insert(0, Path(located))
        # Google Chrome remains a fallback when Edge is not present.
        chrome_candidates = [
            local / "Google/Chrome/Application/chrome.exe",
            Path(os.environ.get("ProgramFiles", r"C:\Program Files")) / "Google/Chrome/Application/chrome.exe",
            Path(os.environ.get("ProgramFiles(x86)", r"C:\Program Files (x86)")) / "Google/Chrome/Application/chrome.exe",
        ]
        # Also resolve custom Chrome installations registered by Windows.
        try:
            import winreg  # type: ignore
            for hive in (winreg.HKEY_CURRENT_USER, winreg.HKEY_LOCAL_MACHINE):
                try:
                    with winreg.OpenKey(hive, r"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe") as key:
                        registered, _ = winreg.QueryValueEx(key, None)
                        if registered:
                            chrome_candidates.insert(0, Path(os.path.expandvars(str(registered))))
                except OSError:
                    continue
        except ImportError:
            pass
        for command in ("chrome.exe", "chrome"):
            located = shutil.which(command)
            if located:
                chrome_candidates.insert(0, Path(located))
        candidates.extend(chrome_candidates)
        candidates = list(dict.fromkeys(candidates))
        for browser in candidates:
            if browser.is_file():
                flags = getattr(subprocess, "DETACHED_PROCESS", 0x00000008) | getattr(subprocess, "CREATE_NEW_PROCESS_GROUP", 0x00000200)
                try:
                    subprocess.Popen([str(browser), "--new-window", url], cwd=ROOT,
                        stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL,
                        stderr=subprocess.DEVNULL, creationflags=flags)
                    say(f"AETHER aperto con {browser.parent.parent.name}.")
                    return
                except OSError:
                    continue
        try:
            subprocess.Popen(["explorer.exe", url], cwd=ROOT, stdin=subprocess.DEVNULL,
                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return
        except OSError:
            pass
    else:
        try:
            if webbrowser.open(url, new=1, autoraise=True):
                return
        except Exception:
            pass
    say(f"Apri questo indirizzo nel browser: {url}")


def main() -> int:
    os.chdir(ROOT)
    say("=" * 60)
    say(" AETHER // JARVIS HUD — AI HORDE CLOUD + OLLAMA + WEBGPU 5.25.0 / FOGLABS")
    say("=" * 60)
    url = existing_instance()
    if url:
        say("[OK] AETHER 5.14.0 è già attivo. Riutilizzo l'istanza.")
    else:
        _process, url = start_server()
    open_browser(url)
    say("Motore IA: Ollama locale con Qwen 3 oppure WebGPU locale; i provider API restano facoltativi. Le chiavi remote restano protette sul PC.")
    say("Uscita vocale: usa esclusivamente le voci già presenti in Windows o nel browser. Non installa pacchetti o voci vocali aggiuntive.")
    say("Lascia attiva la finestra del server finché usi AETHER. CTRL+C per interrompere il launcher.")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except KeyboardInterrupt:
        say("Avvio interrotto.")
        raise SystemExit(130)
    except Exception as exc:
        import traceback
        detail = "\n".join(traceback.format_exception(type(exc), exc, exc.__traceback__))
        try:
            with (ROOT / "aether-launcher.log").open("a", encoding="utf-8") as log:
                log.write(f"\n--- ERRORE LAUNCHER {time.strftime('%Y-%m-%d %H:%M:%S')} ---\n{detail}\n")
        except OSError:
            pass
        say("[ERRORE IMPREVISTO] " + str(exc))
        say("Dettagli salvati in aether-launcher.log")
        raise SystemExit(99)
