from __future__ import annotations

"""JARVIS Desktop Agent: loopback-only, allowlisted Windows companion.

This service deliberately does not expose a shell, arbitrary scripts, remote
keyboard/mouse control, or filesystem browsing. It opens a small allowlist of
apps/sites and prepares Google Calendar event drafts for user review.
"""

import json
import os
import platform
import re
import secrets
import shutil
import subprocess
import threading
import time
import webbrowser
from datetime import datetime, timezone
from email.utils import parseaddr
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlencode, urlsplit
from zoneinfo import ZoneInfo

try:
    from morsechat_bridge import _activate_window, _find_morsechat_window, _is_foreground_window, _morse_send_cancel, transmit_morsechat_message
except Exception:  # MorseChat remains optional; the rest of the agent must still start.
    _activate_window = None
    _find_morsechat_window = None
    _is_foreground_window = None
    _morse_send_cancel = None
    transmit_morsechat_message = None

HOST = "127.0.0.1"
PORT = 18765
BUILD = "1.3.0"
MORSECHAT_URL = "https://morse.halb.it/"
MORSECHAT_PAGE_SETTLE_SECONDS = 1.8
MAX_BODY = 64 * 1024
APP_DATA = Path(os.environ.get("LOCALAPPDATA", str(Path.home() / ".local" / "share"))) / "FogLabs" / "JARVISDesktopAgent"
TOKEN_FILE = APP_DATA / "agent-token.txt"

BASE_ALLOWED_ORIGINS = {
    "https://jarvis-6c5.pages.dev",
    *(f"http://127.0.0.1:{port}" for port in range(8787, 8793)),
    *(f"http://localhost:{port}" for port in range(8787, 8793)),
}
for _origin in os.environ.get("JARVIS_AGENT_ALLOWED_ORIGIN", "").split(","):
    if _origin.strip():
        BASE_ALLOWED_ORIGINS.add(_origin.strip().rstrip("/"))

APP_COMMANDS: dict[str, tuple[str, ...]] = {
    "chrome": ("chrome.exe", "chrome"),
    "edge": ("msedge.exe", "msedge"),
    "notepad": ("notepad.exe",),
    "calculator": ("calc.exe",),
    "paint": ("mspaint.exe",),
    "explorer": ("explorer.exe",),
    "task_manager": ("taskmgr.exe",),
    "vscode": ("code",),
    "blender": ("blender",),
}
MEDIA_KEYS = {
    "media_toggle": (0xB3, 1),
    "media_next": (0xB0, 1),
    "media_previous": (0xB1, 1),
    "volume_up": (0xAF, 3),
    "volume_down": (0xAE, 3),
}
EMAIL_RE = re.compile(r"^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$", re.I)

PAIRING_PIN = f"{secrets.randbelow(1_000_000):06d}"
PAIRING_CREATED_AT = time.time()
PAIRING_ATTEMPTS = 0
PAIRING_USED = False
PAIRING_LOCK = threading.Lock()


def _load_or_create_token() -> str:
    APP_DATA.mkdir(parents=True, exist_ok=True)
    try:
        value = TOKEN_FILE.read_text(encoding="ascii").strip()
        if re.fullmatch(r"[A-Za-z0-9_-]{40,100}", value):
            return value
    except OSError:
        pass
    value = secrets.token_urlsafe(48)
    TOKEN_FILE.write_text(value, encoding="ascii")
    try:
        TOKEN_FILE.chmod(0o600)
    except OSError:
        pass
    return value


AGENT_TOKEN = _load_or_create_token()


def _safe_email_list(raw: str | list[str]) -> list[str]:
    values: list[str] = []
    if isinstance(raw, list):
        candidates = raw
    else:
        candidates = re.split(r"[,;\n]+", str(raw or ""))
    for item in candidates:
        raw_item = str(item).strip()
        if not raw_item:
            continue
        email = parseaddr(raw_item)[1].strip()
        if not email or not EMAIL_RE.fullmatch(email):
            raise ValueError(f"Indirizzo email non valido: {raw_item[:80]}")
        normal = email.lower()
        if normal not in values:
            values.append(normal)
        if len(values) > 10:
            raise ValueError("Sono consentiti al massimo 10 invitati per bozza.")
    if not values:
        raise ValueError("Inserisci almeno un indirizzo email dei partecipanti.")
    return values


def build_calendar_draft_url(payload: dict) -> str:
    title = " ".join(str(payload.get("title", "")).split())[:120]
    if not title:
        raise ValueError("Inserisci il titolo della riunione.")
    start_raw = str(payload.get("start", "")).strip()
    end_raw = str(payload.get("end", "")).strip()
    if not start_raw or not end_raw:
        raise ValueError("Inserisci data e ora di inizio e fine.")
    try:
        start = datetime.fromisoformat(start_raw.replace("Z", "+00:00"))
        end = datetime.fromisoformat(end_raw.replace("Z", "+00:00"))
    except ValueError as exc:
        raise ValueError("Data o ora non riconosciuta.") from exc
    rome = ZoneInfo("Europe/Rome")
    if start.tzinfo is None:
        start = start.replace(tzinfo=rome)
    if end.tzinfo is None:
        end = end.replace(tzinfo=rome)
    if end <= start:
        raise ValueError("L'orario di fine deve essere successivo all'inizio.")
    if (end - start).total_seconds() > 8 * 60 * 60:
        raise ValueError("La durata della riunione non può superare 8 ore.")
    attendees = _safe_email_list(payload.get("attendees", ""))
    details = str(payload.get("details", "")).strip()[:2000]
    dates = start.astimezone(timezone.utc).strftime("%Y%m%dT%H%M%SZ") + "/" + end.astimezone(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    query = urlencode({
        "action": "TEMPLATE",
        "text": title,
        "dates": dates,
        "details": details,
        "add": ",".join(attendees),
        "ctz": "Europe/Rome",
    })
    return "https://calendar.google.com/calendar/render?" + query


def _open_app(app_id: str) -> str:
    if os.name != "nt":
        raise RuntimeError("L'apertura delle applicazioni è supportata in questa build Windows.")
    app_id = str(app_id or "").strip().lower()
    if app_id == "settings":
        os.startfile("ms-settings:")  # type: ignore[attr-defined]
        return "Ho aperto le Impostazioni di Windows."
    candidates = APP_COMMANDS.get(app_id)
    if not candidates:
        raise ValueError("Applicazione non presente nella lista consentita.")
    resolved = next((shutil.which(candidate) for candidate in candidates if shutil.which(candidate)), None)
    if not resolved:
        local = Path(os.environ.get("LOCALAPPDATA", str(Path.home() / "AppData/Local")))
        pf = Path(os.environ.get("ProgramFiles", r"C:\Program Files"))
        pfx = Path(os.environ.get("ProgramFiles(x86)", r"C:\Program Files (x86)"))
        paths = {
            "chrome": [pf / "Google/Chrome/Application/chrome.exe", pfx / "Google/Chrome/Application/chrome.exe", local / "Google/Chrome/Application/chrome.exe"],
            "edge": [pf / "Microsoft/Edge/Application/msedge.exe", pfx / "Microsoft/Edge/Application/msedge.exe"],
            "vscode": [local / "Programs/Microsoft VS Code/Code.exe", pf / "Microsoft VS Code/Code.exe"],
            "blender": sorted((pf / "Blender Foundation").glob("Blender*/blender.exe"), reverse=True),
        }
        resolved = next((str(path) for path in paths.get(app_id, []) if path.is_file()), None)
    if not resolved:
        raise RuntimeError(f"Non trovo {app_id} installato sul PC.")
    subprocess.Popen([resolved], shell=False, close_fds=True, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return f"Ho avviato {app_id.replace('_', ' ')}."


def _open_url(raw_url: str) -> str:
    raw_url = str(raw_url or "").strip()
    if not raw_url or len(raw_url) > 2048 or re.search(r"[\r\n\t ]", raw_url):
        raise ValueError("Indirizzo web vuoto o non valido.")
    parsed = urlsplit(raw_url)
    if parsed.scheme.lower() not in {"http", "https"} or not parsed.hostname or parsed.username or parsed.password:
        raise ValueError("Sono ammessi soltanto indirizzi HTTP o HTTPS validi.")
    if not webbrowser.open(raw_url, new=2, autoraise=True):
        raise RuntimeError("Windows non ha confermato l'apertura del browser.")
    return f"Ho aperto {parsed.hostname} nel browser predefinito."


def _resolve_morsechat_browser() -> tuple[str | None, str | None]:
    """Find Chrome first, then Edge; both support a dedicated --app window."""
    browser_candidates = (
        ("Chrome", ("chrome.exe", "chrome"), "Google/Chrome/Application/chrome.exe"),
        ("Edge", ("msedge.exe", "msedge"), "Microsoft/Edge/Application/msedge.exe"),
    )
    local = Path(os.environ.get("LOCALAPPDATA", str(Path.home() / "AppData/Local")))
    program_roots = [
        Path(os.environ.get("ProgramFiles", r"C:\Program Files")),
        Path(os.environ.get("ProgramFiles(x86)", r"C:\Program Files (x86)")),
        local,
    ]
    for label, commands, relative_path in browser_candidates:
        resolved = next((shutil.which(command) for command in commands if shutil.which(command)), None)
        if resolved:
            return resolved, label
        for root in program_roots:
            candidate = root / relative_path
            if candidate.is_file():
                return str(candidate), label
    return None, None


def _open_morsechat_window(wait_seconds: float = 22.0) -> dict:
    """Open or focus MorseChat in its own Chrome/Edge app window and wait for its title."""
    if os.name != "nt":
        raise RuntimeError("La finestra MorseChat dedicata è disponibile tramite il Desktop Agent Windows.")
    if _find_morsechat_window is None or _activate_window is None:
        raise RuntimeError("Il bridge MorseChat non è caricato. Reinstalla/aggiorna il Desktop Agent.")

    hwnd, matched = _find_morsechat_window()
    if matched and hwnd is None:
        raise RuntimeError("Ci sono più finestre MorseChat. Lasciane aperta una sola per evitare invii alla finestra sbagliata.")
    if hwnd is not None:
        if not _activate_window(hwnd):
            raise RuntimeError("Ho trovato la finestra MorseChat ma Windows non mi permette di portarla in primo piano. Cliccala una volta e riprova.")
        time.sleep(0.35)
        if _is_foreground_window is not None and not _is_foreground_window(hwnd):
            raise RuntimeError("La finestra MorseChat non è rimasta in primo piano. Non invio caratteri: riprova senza cambiare finestra.")
        return {"ok": True, "windowFound": True, "windowForeground": True, "windowOpened": False, "browser": "Chrome/Edge", "url": MORSECHAT_URL, "pageReady": True, "message": "Finestra MorseChat già aperta, pagina riattivata e pronta in primo piano."}

    executable, browser = _resolve_morsechat_browser()
    if not executable:
        raise RuntimeError("Non trovo Google Chrome o Microsoft Edge. Installa o avvia uno dei due browser e riprova.")
    try:
        subprocess.Popen(
            [executable, "--new-window", f"--app={MORSECHAT_URL}"],
            shell=False,
            close_fds=True,
            stdin=subprocess.DEVNULL,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    except OSError as exc:
        raise RuntimeError(f"Non riesco ad avviare la finestra MorseChat in {browser}: {exc}") from exc

    deadline = time.monotonic() + max(3.0, float(wait_seconds))
    while time.monotonic() < deadline:
        hwnd, matched = _find_morsechat_window()
        if matched and hwnd is None:
            raise RuntimeError("Sono state rilevate più finestre MorseChat. Chiudi i duplicati e riprova.")
        if hwnd is not None:
            # The page title appears before the application finishes initializing its chat UI.
            # Give the page/WebSocket a short settling window before declaring it ready.
            time.sleep(MORSECHAT_PAGE_SETTLE_SECONDS)
            current_hwnd, current_matched = _find_morsechat_window()
            if current_matched and current_hwnd is None:
                raise RuntimeError("Sono state rilevate più finestre MorseChat. Chiudi i duplicati e riprova.")
            if current_hwnd != hwnd:
                continue
            for _ in range(3):
                if _activate_window(hwnd) and (_is_foreground_window is None or _is_foreground_window(hwnd)):
                    return {"ok": True, "windowFound": True, "windowForeground": True, "windowOpened": True, "browser": browser, "url": MORSECHAT_URL, "pageReady": True, "message": f"MorseChat aperto in una finestra dedicata di {browser}; pagina caricata e riportata in primo piano."}
                time.sleep(0.25)
        time.sleep(0.35)
    raise RuntimeError("Ho avviato la finestra MorseChat, ma non riesco ancora a identificarla. Attendi che la pagina termini il caricamento e premi APRI MORSECHAT; non è stato inviato alcun carattere.")


def _media_action(action: str) -> str:
    if os.name != "nt":
        raise RuntimeError("I tasti multimediali sono disponibili soltanto su Windows.")
    if action not in MEDIA_KEYS:
        raise ValueError("Comando multimediale non consentito.")
    import ctypes
    vk, repeats = MEDIA_KEYS[action]
    user32 = ctypes.windll.user32
    for _ in range(repeats):
        user32.keybd_event(vk, 0, 0, 0)
        time.sleep(0.02)
        user32.keybd_event(vk, 0, 0x0002, 0)
        time.sleep(0.04)
    labels = {
        "media_toggle": "Ho inviato play/pausa al lettore attivo.",
        "media_next": "Ho richiesto la traccia successiva.",
        "media_previous": "Ho richiesto la traccia precedente.",
        "volume_up": "Ho aumentato il volume di sistema.",
        "volume_down": "Ho abbassato il volume di sistema.",
    }
    return labels[action]


def execute_action(payload: dict) -> dict:
    if payload.get("confirmed") is not True:
        raise ValueError("L'azione richiede una conferma esplicita da Jarvis.")
    action = str(payload.get("action", "")).strip().lower()
    if action == "open_app":
        app_id = str(payload.get("app", "")).strip().lower()
        return {"ok": True, "action": action, "message": _open_app(app_id)}
    if action == "open_url":
        return {"ok": True, "action": action, "message": _open_url(payload.get("url", ""))}
    if action == "open_calendar":
        return {"ok": True, "action": action, "message": _open_url("https://calendar.google.com/calendar/u/0/r")}
    if action == "open_meet":
        return {"ok": True, "action": action, "message": _open_url("https://meet.google.com/new")}
    if action == "open_folder":
        if os.name != "nt":
            raise RuntimeError("Apertura cartelle supportata in questa build Windows.")
        folder_id = str(payload.get("folder", "")).strip().lower()
        home = Path.home()
        folders = {
            "desktop": home / "Desktop",
            "documents": home / "Documents",
            "downloads": home / "Downloads",
        }
        folder = folders.get(folder_id)
        if folder is None or not folder.exists():
            raise ValueError("Cartella non disponibile o non consentita.")
        os.startfile(str(folder))  # type: ignore[attr-defined]
        return {"ok": True, "action": action, "message": f"Ho aperto {folder_id}."}
    if action in MEDIA_KEYS:
        return {"ok": True, "action": action, "message": _media_action(action)}
    if action == "morsechat_open":
        return {**_open_morsechat_window(), "action": action, "code": "window_focused"}
    if action == "morsechat_status":
        if os.name != "nt" or _find_morsechat_window is None:
            return {"ok": True, "supported": False, "paired": True, "windowFound": False, "code": "windows_only", "message": "Il ponte MorseChat diretto è disponibile soltanto su Windows."}
        hwnd, matched = _find_morsechat_window()
        if hwnd is not None:
            foreground = bool(_is_foreground_window and _is_foreground_window(hwnd))
            detail = "Finestra MorseChat identificata e in primo piano." if foreground else "Finestra MorseChat identificata. JARVIS la porterà in primo piano automaticamente prima dell'invio."
            return {"ok": True, "supported": True, "paired": True, "windowFound": True, "windowForeground": foreground, "pageReady": True, "code": "window_ready", "message": detail}
        if matched:
            return {"ok": True, "supported": True, "paired": True, "windowFound": False, "code": "window_ambiguous", "message": "Sono presenti più finestre MorseChat: chiudi i duplicati e lascia aperta una sola finestra."}
        return {"ok": True, "supported": True, "paired": True, "windowFound": False, "code": "window_not_found", "message": "La pagina non è aperta. Premi APRI MORSECHAT: verrà creata una finestra Chrome dedicata."}
    if action == "morsechat_send":
        if transmit_morsechat_message is None:
            return {"ok": False, "code": "bridge_unavailable", "message": "Modulo MorseChat non disponibile in questa installazione."}
        # An explicit send request always opens/focuses the MorseChat page first.
        # _open_morsechat_window waits for the dedicated app window and page startup.
        window = _open_morsechat_window()
        if not window.get("windowForeground") or not window.get("pageReady"):
            raise RuntimeError("MorseChat non è pronto in primo piano. Nessun carattere è stato inviato.")
        result = transmit_morsechat_message(payload.get("message", ""), payload.get("wpm", 12), payload.get("confirmed", False))
        if not result.get("ok"):
            raise RuntimeError(str(result.get("message") or result.get("code") or "Trasmissione MorseChat non riuscita."))
        return {**result, "action": action, "windowOpened": window.get("windowOpened", False), "browser": window.get("browser", "Chrome/Edge"), "windowForeground": True, "message": "Pagina MorseChat in primo piano. " + str(result.get("message") or "Trasmissione completata.")}
    if action == "morsechat_stop":
        if _morse_send_cancel is not None:
            _morse_send_cancel.set()
        return {"ok": True, "action": action, "code": "cancel_requested", "message": "Interruzione MorseChat richiesta."}
    if action == "create_meet_draft":
        url = build_calendar_draft_url(payload)
        if not webbrowser.open(url, new=2, autoraise=True):
            raise RuntimeError("Non sono riuscito ad aprire Google Calendar.")
        return {
            "ok": True,
            "action": action,
            "draftOpened": True,
            "message": "Bozza aperta in Google Calendar. Controlla partecipanti e orario, aggiungi Google Meet con il comando della pagina e premi Salva. Nessun invito è stato inviato da Jarvis.",
        }
    raise ValueError("Azione non riconosciuta o non consentita.")


class AgentHandler(BaseHTTPRequestHandler):
    server_version = f"JARVIS-Desktop-Agent/{BUILD}"

    def log_message(self, fmt: str, *args: object) -> None:
        return

    def _origin(self) -> str:
        return str(self.headers.get("Origin", "")).rstrip("/")

    def _host_allowed(self) -> bool:
        host = self.headers.get("Host", "").split(":", 1)[0].strip("[]").lower()
        return host in {"127.0.0.1", "localhost"}

    def _origin_allowed(self) -> bool:
        origin = self._origin()
        return not origin or origin in BASE_ALLOWED_ORIGINS

    def _send(self, payload: dict, status: int = 200) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store, max-age=0")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        origin = self._origin()
        if origin and origin in BASE_ALLOWED_ORIGINS:
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Access-Control-Allow-Credentials", "false")
            self.send_header("Vary", "Origin")
        self.end_headers()
        try:
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def _read_json(self) -> dict:
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0
        if length < 1 or length > MAX_BODY:
            raise ValueError("Richiesta vuota o troppo grande.")
        data = json.loads(self.rfile.read(length).decode("utf-8"))
        if not isinstance(data, dict):
            raise ValueError("Formato JSON non valido.")
        return data

    def _authorized(self) -> bool:
        value = str(self.headers.get("Authorization", ""))
        supplied = value[7:].strip() if value.lower().startswith("bearer ") else ""
        return bool(supplied) and secrets.compare_digest(supplied, AGENT_TOKEN)

    def _common_guard(self) -> bool:
        if not self._host_allowed():
            self._send({"ok": False, "error": "Host non consentito: agente accessibile soltanto da questo PC."}, 403)
            return False
        if not self._origin_allowed():
            self._send({"ok": False, "error": "Origine non autorizzata."}, 403)
            return False
        return True

    def do_OPTIONS(self) -> None:
        if not self._common_guard():
            return
        self.send_response(204)
        self.send_header("Cache-Control", "no-store")
        origin = self._origin()
        if origin:
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Authorization, Content-Type")
            self.send_header("Access-Control-Max-Age", "300")
            self.send_header("Vary", "Origin")
        self.end_headers()

    def do_GET(self) -> None:
        if not self._common_guard():
            return
        parsed = urlsplit(self.path)
        if parsed.path == "/health":
            self._send({"ok": True, "service": "JARVIS Desktop Agent", "build": BUILD, "platform": platform.system(), "pairingRequired": True})
            return
        if parsed.path == "/status":
            if not self._authorized():
                self._send({"ok": False, "error": "Agente non associato a questa sessione Jarvis."}, 401)
                return
            self._send({
                "ok": True,
                "service": "JARVIS Desktop Agent",
                "build": BUILD,
                "platform": platform.platform(),
                "actions": ["open_app", "open_url", "open_calendar", "open_meet", "create_meet_draft", "open_folder", "morsechat_open", "morsechat_status", "morsechat_send", "morsechat_stop", *MEDIA_KEYS],
                "apps": sorted([*APP_COMMANDS, "settings"]),
                "networkScope": "127.0.0.1 only",
            })
            return
        self._send({"ok": False, "error": "Endpoint non trovato."}, 404)

    def do_POST(self) -> None:
        if not self._common_guard():
            return
        parsed = urlsplit(self.path)
        try:
            data = self._read_json()
        except (ValueError, json.JSONDecodeError, UnicodeDecodeError) as exc:
            self._send({"ok": False, "error": str(exc)}, 400)
            return
        if parsed.path == "/pair":
            global PAIRING_ATTEMPTS, PAIRING_USED
            with PAIRING_LOCK:
                if PAIRING_USED or time.time() - PAIRING_CREATED_AT > 15 * 60:
                    self._send({"ok": False, "error": "PIN scaduto o già utilizzato. Riavvia AVVIA-AGENTE-DESKTOP.bat per generarne uno nuovo."}, 410)
                    return
                PAIRING_ATTEMPTS += 1
                supplied = str(data.get("pin", "")).strip()
                if PAIRING_ATTEMPTS > 10 or not secrets.compare_digest(supplied, PAIRING_PIN):
                    self._send({"ok": False, "error": "PIN di associazione non valido."}, 401)
                    return
                PAIRING_USED = True
            self._send({"ok": True, "token": AGENT_TOKEN, "message": "Agente associato. Conserva il token soltanto in questo browser personale."})
            return
        if parsed.path == "/action":
            if not self._authorized():
                self._send({"ok": False, "error": "Agente non associato. Collega prima Jarvis con il PIN locale."}, 401)
                return
            try:
                result = execute_action(data)
                self._send(result)
            except ValueError as exc:
                self._send({"ok": False, "error": str(exc)}, 400)
            except RuntimeError as exc:
                self._send({"ok": False, "error": str(exc)}, 409)
            except OSError as exc:
                self._send({"ok": False, "error": "Azione Windows non riuscita: " + str(exc)[:180]}, 500)
            return
        self._send({"ok": False, "error": "Endpoint non trovato."}, 404)


def main() -> None:
    if os.name != "nt":
        print("JARVIS Desktop Agent 1.2.0 è destinato a Windows.")
    server = ThreadingHTTPServer((HOST, PORT), AgentHandler)
    server.daemon_threads = True
    print("=" * 64)
    print(" JARVIS // FOG DESKTOP AGENT")
    print("=" * 64)
    print(f"Servizio locale: http://{HOST}:{PORT}")
    print(f"PIN DI ASSOCIAZIONE (valido 15 minuti): {PAIRING_PIN}")
    print("Apri Jarvis, vai in STRUMENTI > FOG DESKTOP PILOT e inserisci il PIN.")
    print("Il servizio ascolta soltanto su 127.0.0.1. Nessuna porta LAN o accesso remoto.")
    print("CTRL+C per fermare l'agente.")
    print("=" * 64)
    try:
        server.serve_forever(poll_interval=0.25)
    except KeyboardInterrupt:
        print("\nJARVIS Desktop Agent arrestato.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
