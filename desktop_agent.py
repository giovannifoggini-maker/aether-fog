from __future__ import annotations

"""JARVIS Desktop Agent: loopback-only, allowlisted Windows companion.

This service deliberately does not expose a shell, arbitrary scripts, remote
keyboard/mouse control, or filesystem browsing. It opens a small allowlist of
apps/sites and prepares Google Calendar event drafts for user review.
"""

import base64
import json
import os
import struct
import math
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
from urllib.request import Request as URLRequest, HTTPRedirectHandler, build_opener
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
BUILD = "1.5.1"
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
    "minecraft": ("MinecraftLauncher.exe", "Minecraft.exe"),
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

# Computer Pilot is a visible, time-limited local session. Screen captures are
# generated on demand, returned to the paired browser, and never written to disk.
COMPUTER_SESSION_ACTIVE = False
COMPUTER_SESSION_STARTED_AT = 0.0
COMPUTER_SESSION_LAST_ACTION = 0.0
COMPUTER_SESSION_TIMEOUT_SECONDS = 8 * 60
COMPUTER_AUTOPILOT_MAX_SECONDS = 60 * 60
COMPUTER_AUTOPILOT_ACTIVE = False
COMPUTER_AUTOPILOT_DEADLINE = 0.0
COMPUTER_AUTOPILOT_MODE = ""
COMPUTER_AUTOPILOT_TARGET_APP = ""
COMPUTER_AUTOPILOT_STEPS = 0
COMPUTER_AUTOPILOT_STOP = threading.Event()
COMPUTER_EMERGENCY_HOTKEY_AVAILABLE = False
COMPUTER_SESSION_LOCK = threading.RLock()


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
    if app_id == "minecraft":
        local = Path(os.environ.get("LOCALAPPDATA", str(Path.home() / "AppData/Local")))
        pf = Path(os.environ.get("ProgramFiles", r"C:\Program Files"))
        pfx = Path(os.environ.get("ProgramFiles(x86)", r"C:\Program Files (x86)"))
        minecraft_paths = [
            pf / "Minecraft Launcher/MinecraftLauncher.exe",
            pfx / "Minecraft Launcher/MinecraftLauncher.exe",
            local / "Programs/Minecraft Launcher/MinecraftLauncher.exe",
            local / "Microsoft/WindowsApps/Minecraft.exe",
        ]
        launcher = next((path for path in minecraft_paths if path.is_file()), None)
        if launcher:
            subprocess.Popen([str(launcher)], shell=False, close_fds=True, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return "Ho avviato Minecraft Launcher. Attendo che la finestra Minecraft sia pronta."
        # Store installations do not expose a stable executable path. Use the
        # visible Windows Start search; never construct or execute a shell command.
        import ctypes
        user32 = ctypes.WinDLL("user32", use_last_error=True)
        user32.keybd_event(0x5B, 0, 0, 0)  # left Windows key down
        time.sleep(0.04)
        user32.keybd_event(0x5B, 0, 0x0002, 0)
        time.sleep(0.25)
        _computer_send_unicode_text("Minecraft")
        time.sleep(0.12)
        user32.keybd_event(0x0D, 0, 0, 0)
        time.sleep(0.04)
        user32.keybd_event(0x0D, 0, 0x0002, 0)
        return "Ho cercato Minecraft nel menu Start di Windows. Se non è installato, JARVIS mostrerà il problema al prossimo controllo."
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
            "minecraft": [
                pf / "Minecraft Launcher/MinecraftLauncher.exe",
                pfx / "Minecraft Launcher/MinecraftLauncher.exe",
                local / "Programs/Minecraft Launcher/MinecraftLauncher.exe",
                local / "Microsoft/WindowsApps/Minecraft.exe",
            ],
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



# ---------------- FOG COMPUTER PILOT · TASK-SCOPED AUTOPILOT ----------------

def _computer_screen_size() -> tuple[int, int]:
    if os.name != "nt":
        raise RuntimeError("FOG COMPUTER PILOT richiede il companion Windows locale.")
    import ctypes
    user32 = ctypes.WinDLL("user32", use_last_error=True)
    user32.GetSystemMetrics.argtypes = [ctypes.c_int]
    user32.GetSystemMetrics.restype = ctypes.c_int
    width, height = int(user32.GetSystemMetrics(0)), int(user32.GetSystemMetrics(1))
    if width < 320 or height < 240 or width > 16384 or height > 16384:
        raise RuntimeError("Risoluzione desktop non riconosciuta o non supportata.")
    return width, height


def _computer_session_status() -> dict:
    global COMPUTER_SESSION_ACTIVE, COMPUTER_SESSION_LAST_ACTION
    with COMPUTER_SESSION_LOCK:
        now = time.monotonic()
        if COMPUTER_AUTOPILOT_ACTIVE and (now >= COMPUTER_AUTOPILOT_DEADLINE or COMPUTER_AUTOPILOT_STOP.is_set()):
            _computer_session_stop_locked()
        remaining = 0
        if COMPUTER_SESSION_ACTIVE:
            timeout = COMPUTER_AUTOPILOT_MAX_SECONDS if COMPUTER_AUTOPILOT_ACTIVE else COMPUTER_SESSION_TIMEOUT_SECONDS
            remaining = max(0, int((COMPUTER_AUTOPILOT_DEADLINE if COMPUTER_AUTOPILOT_ACTIVE else COMPUTER_SESSION_LAST_ACTION + timeout) - now))
            if remaining <= 0:
                _computer_session_stop_locked()
        status = {
            "ok": True,
            "supported": os.name == "nt",
            "active": bool(COMPUTER_SESSION_ACTIVE),
            "timeoutSeconds": COMPUTER_SESSION_TIMEOUT_SECONDS,
            "remainingSeconds": remaining if COMPUTER_SESSION_ACTIVE else 0,
            "autopilotActive": bool(COMPUTER_AUTOPILOT_ACTIVE),
            "autopilotMode": COMPUTER_AUTOPILOT_MODE if COMPUTER_AUTOPILOT_ACTIVE else "",
            "autopilotTargetApp": COMPUTER_AUTOPILOT_TARGET_APP if COMPUTER_AUTOPILOT_ACTIVE else "",
            "autopilotSteps": COMPUTER_AUTOPILOT_STEPS,
            "autopilotMaxSeconds": COMPUTER_AUTOPILOT_MAX_SECONDS,
            "emergencyHotkeyAvailable": bool(COMPUTER_EMERGENCY_HOTKEY_AVAILABLE),
            "emergencyHotkey": "CTRL+ALT+F12" if COMPUTER_EMERGENCY_HOTKEY_AVAILABLE else "non disponibile",
            "captureMode": "task-scoped-snapshots" if COMPUTER_AUTOPILOT_ACTIVE else "on-demand-only",
            "storage": "no-disk-storage",
            "message": "AUTOPILOT attivo · snapshot per la sola missione corrente." if COMPUTER_AUTOPILOT_ACTIVE else ("Sessione locale attiva. Le schermate vengono acquisite soltanto su richiesta." if COMPUTER_SESSION_ACTIVE else "Sessione computer inattiva."),
        }
    if status["supported"]:
        try:
            width, height = _computer_screen_size()
            status["screenWidth"] = width
            status["screenHeight"] = height
        except Exception:
            status["screenWidth"] = 0
            status["screenHeight"] = 0
    return status


def _computer_session_start(payload: dict) -> dict:
    global COMPUTER_SESSION_ACTIVE, COMPUTER_SESSION_STARTED_AT, COMPUTER_SESSION_LAST_ACTION
    if payload.get("confirmed") is not True:
        raise ValueError("Avvio sessione computer: conferma esplicita richiesta.")
    if os.name != "nt":
        raise RuntimeError("FOG COMPUTER PILOT è disponibile soltanto con il companion Windows locale.")
    _computer_screen_size()
    now = time.monotonic()
    with COMPUTER_SESSION_LOCK:
        if COMPUTER_AUTOPILOT_ACTIVE:
            raise RuntimeError("Una missione Autopilot è già attiva. Fermala prima di avviarne un'altra.")
        COMPUTER_AUTOPILOT_STOP.clear()
        COMPUTER_SESSION_ACTIVE = True
        COMPUTER_SESSION_STARTED_AT = now
        COMPUTER_SESSION_LAST_ACTION = now
    return {**_computer_session_status(), "message": "FOG COMPUTER PILOT attivo. Modalità manuale: cattura e azioni su richiesta."}


def _computer_autopilot_start(payload: dict) -> dict:
    global COMPUTER_AUTOPILOT_ACTIVE, COMPUTER_AUTOPILOT_DEADLINE, COMPUTER_AUTOPILOT_MODE
    global COMPUTER_AUTOPILOT_TARGET_APP, COMPUTER_AUTOPILOT_STEPS
    if payload.get("confirmed") is not True or payload.get("taskConsent") is not True:
        raise ValueError("Autopilot: serve una conferma iniziale della missione e della condivisione degli snapshot per questa sessione.")
    with COMPUTER_SESSION_LOCK:
        if COMPUTER_AUTOPILOT_ACTIVE:
            raise RuntimeError("Una missione Autopilot è già attiva. Premi STOP prima di iniziarne un'altra.")
    mode = str(payload.get("mode", "desktop")).strip().lower()
    target_app = str(payload.get("targetApp", "desktop")).strip().lower()
    if mode not in {"desktop", "game", "game_observer"}:
        raise ValueError("Modalità Autopilot non valida.")
    if mode == "game" and target_app != "minecraft":
        raise ValueError("L'Autopilot con input di gioco è limitato a Minecraft in questa build.")
    if mode == "game_observer" and target_app != "active_game":
        raise ValueError("Il Game Objective Tracker richiede la finestra di gioco attiva in modalità sola osservazione.")
    if mode == "desktop" and target_app not in {"desktop", "chrome", "edge", "notepad", "vscode", "blender"}:
        raise ValueError("Applicazione target non disponibile per l'Autopilot desktop.")
    try:
        duration = int(payload.get("durationSeconds", 600))
    except (TypeError, ValueError):
        raise ValueError("Durata Autopilot non valida.")
    if duration < 60 or duration > COMPUTER_AUTOPILOT_MAX_SECONDS:
        raise ValueError("La missione deve durare tra 1 e 60 minuti.")
    _computer_session_start({"confirmed": True})
    now = time.monotonic()
    with COMPUTER_SESSION_LOCK:
        COMPUTER_AUTOPILOT_STOP.clear()
        COMPUTER_AUTOPILOT_ACTIVE = True
        COMPUTER_AUTOPILOT_MODE = mode
        COMPUTER_AUTOPILOT_TARGET_APP = target_app
        COMPUTER_AUTOPILOT_DEADLINE = now + duration
        COMPUTER_AUTOPILOT_STEPS = 0
        COMPUTER_SESSION_LAST_ACTION = now
    app_message = ""
    try:
        # Launch the allowlisted target only after the remote OWNER session has
        # been verified by the HTTP handler and the timed task session exists.
        if target_app not in {"desktop", "active_game"}:
            app_message = _open_app(target_app)
        elif mode == "game_observer":
            app_message = "Game Objective Tracker attivo in sola osservazione: porta in primo piano il gioco che vuoi monitorare. Nessun input verrà inviato."
    except Exception:
        _computer_autopilot_stop()
        raise
    suffix = (" · " + app_message) if app_message else ""
    return {**_computer_session_status(), "appMessage": app_message, "message": f"AUTOPILOT avviato · {mode.upper()} · massimo {duration // 60} minuti. Comando STOP sempre disponibile." + suffix}


def _computer_session_stop_locked() -> None:
    global COMPUTER_SESSION_ACTIVE, COMPUTER_SESSION_STARTED_AT, COMPUTER_SESSION_LAST_ACTION
    global COMPUTER_AUTOPILOT_ACTIVE, COMPUTER_AUTOPILOT_DEADLINE, COMPUTER_AUTOPILOT_MODE, COMPUTER_AUTOPILOT_TARGET_APP
    COMPUTER_AUTOPILOT_STOP.set()
    COMPUTER_AUTOPILOT_ACTIVE = False
    COMPUTER_AUTOPILOT_DEADLINE = 0.0
    COMPUTER_AUTOPILOT_MODE = ""
    COMPUTER_AUTOPILOT_TARGET_APP = ""
    COMPUTER_SESSION_ACTIVE = False
    COMPUTER_SESSION_STARTED_AT = 0.0
    COMPUTER_SESSION_LAST_ACTION = 0.0


def _computer_autopilot_stop() -> dict:
    with COMPUTER_SESSION_LOCK:
        _computer_session_stop_locked()
    return {"ok": True, "active": False, "autopilotActive": False, "message": "STOP ricevuto: JARVIS non invierà altri input né acquisirà altri screenshot."}


def _computer_session_stop(payload: dict | None = None) -> dict:
    if payload is not None and payload.get("confirmed") is not True:
        raise ValueError("Arresto sessione computer: conferma esplicita richiesta.")
    return _computer_autopilot_stop()


def _require_computer_session(payload: dict | None = None) -> None:
    global COMPUTER_SESSION_ACTIVE, COMPUTER_SESSION_LAST_ACTION
    if payload is not None and payload.get("confirmed") is not True:
        raise ValueError("L'azione sul computer richiede una conferma esplicita.")
    if os.name != "nt":
        raise RuntimeError("FOG COMPUTER PILOT è disponibile soltanto con il companion Windows locale.")
    with COMPUTER_SESSION_LOCK:
        now = time.monotonic()
        if COMPUTER_AUTOPILOT_ACTIVE and (COMPUTER_AUTOPILOT_STOP.is_set() or now >= COMPUTER_AUTOPILOT_DEADLINE):
            _computer_session_stop_locked()
        if not COMPUTER_SESSION_ACTIVE:
            raise RuntimeError("Sessione computer non attiva. Avvia una missione o una sessione manuale in FOG LAB.")
        if not COMPUTER_AUTOPILOT_ACTIVE and now - COMPUTER_SESSION_LAST_ACTION > COMPUTER_SESSION_TIMEOUT_SECONDS:
            _computer_session_stop_locked()
            raise RuntimeError("Sessione computer scaduta per inattività. Avviala nuovamente dal pannello.")
        COMPUTER_SESSION_LAST_ACTION = now


def _capture_screen_bmp(max_width: int = 1280, max_height: int = 720) -> dict:
    """Capture the visible Windows desktop into an in-memory BMP (never saved)."""
    _require_computer_session({"confirmed": True})
    if os.name != "nt":
        raise RuntimeError("Cattura schermo disponibile soltanto su Windows.")
    import ctypes

    class BITMAPINFOHEADER(ctypes.Structure):
        _fields_ = [
            ("biSize", ctypes.c_uint32), ("biWidth", ctypes.c_int32), ("biHeight", ctypes.c_int32),
            ("biPlanes", ctypes.c_uint16), ("biBitCount", ctypes.c_uint16), ("biCompression", ctypes.c_uint32),
            ("biSizeImage", ctypes.c_uint32), ("biXPelsPerMeter", ctypes.c_int32), ("biYPelsPerMeter", ctypes.c_int32),
            ("biClrUsed", ctypes.c_uint32), ("biClrImportant", ctypes.c_uint32),
        ]

    class BITMAPINFO(ctypes.Structure):
        _fields_ = [("bmiHeader", BITMAPINFOHEADER), ("bmiColors", ctypes.c_uint32 * 3)]

    user32 = ctypes.WinDLL("user32", use_last_error=True)
    gdi32 = ctypes.WinDLL("gdi32", use_last_error=True)
    user32.GetDC.argtypes = [ctypes.c_void_p]
    user32.GetDC.restype = ctypes.c_void_p
    user32.ReleaseDC.argtypes = [ctypes.c_void_p, ctypes.c_void_p]
    user32.ReleaseDC.restype = ctypes.c_int
    gdi32.CreateCompatibleDC.argtypes = [ctypes.c_void_p]
    gdi32.CreateCompatibleDC.restype = ctypes.c_void_p
    gdi32.CreateCompatibleBitmap.argtypes = [ctypes.c_void_p, ctypes.c_int, ctypes.c_int]
    gdi32.CreateCompatibleBitmap.restype = ctypes.c_void_p
    gdi32.SelectObject.argtypes = [ctypes.c_void_p, ctypes.c_void_p]
    gdi32.SelectObject.restype = ctypes.c_void_p
    gdi32.SetStretchBltMode.argtypes = [ctypes.c_void_p, ctypes.c_int]
    gdi32.SetStretchBltMode.restype = ctypes.c_int
    gdi32.StretchBlt.argtypes = [ctypes.c_void_p, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_int,
                                  ctypes.c_void_p, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_uint32]
    gdi32.StretchBlt.restype = ctypes.c_int
    gdi32.GetDIBits.argtypes = [ctypes.c_void_p, ctypes.c_void_p, ctypes.c_uint, ctypes.c_uint,
                                ctypes.c_void_p, ctypes.POINTER(BITMAPINFO), ctypes.c_uint]
    gdi32.GetDIBits.restype = ctypes.c_int
    gdi32.DeleteObject.argtypes = [ctypes.c_void_p]
    gdi32.DeleteObject.restype = ctypes.c_int
    gdi32.DeleteDC.argtypes = [ctypes.c_void_p]
    gdi32.DeleteDC.restype = ctypes.c_int

    screen_w, screen_h = _computer_screen_size()
    scale = min(1.0, max_width / screen_w, max_height / screen_h)
    out_w = max(1, int(screen_w * scale))
    out_h = max(1, int(screen_h * scale))
    stride = ((out_w * 3 + 3) // 4) * 4
    image_size = stride * out_h
    if image_size > 4 * 1024 * 1024:
        raise RuntimeError("Screenshot oltre il limite locale consentito.")

    hdc_screen = user32.GetDC(None)
    if not hdc_screen:
        raise RuntimeError("Windows non ha concesso accesso alla superficie desktop.")
    hdc_memory = None
    bitmap = None
    old_bitmap = None
    try:
        hdc_memory = gdi32.CreateCompatibleDC(hdc_screen)
        if not hdc_memory:
            raise RuntimeError("Impossibile creare il buffer grafico locale.")
        bitmap = gdi32.CreateCompatibleBitmap(hdc_screen, out_w, out_h)
        if not bitmap:
            raise RuntimeError("Impossibile creare il buffer immagine.")
        old_bitmap = gdi32.SelectObject(hdc_memory, bitmap)
        gdi32.SetStretchBltMode(hdc_memory, 4)  # HALFTONE
        if not gdi32.StretchBlt(hdc_memory, 0, 0, out_w, out_h, hdc_screen, 0, 0, screen_w, screen_h, 0x00CC0020):
            raise RuntimeError("Windows non è riuscito a catturare lo schermo.")
        gdi32.SelectObject(hdc_memory, old_bitmap)
        old_bitmap = None
        info = BITMAPINFO()
        info.bmiHeader = BITMAPINFOHEADER(
            ctypes.sizeof(BITMAPINFOHEADER), out_w, -out_h, 1, 24, 0, image_size,
            2835, 2835, 0, 0
        )
        pixels = (ctypes.c_ubyte * image_size)()
        lines = gdi32.GetDIBits(hdc_screen, bitmap, 0, out_h, ctypes.byref(pixels), ctypes.byref(info), 0)
        if lines != out_h:
            raise RuntimeError("Windows ha restituito uno screenshot incompleto.")
        pixel_bytes = bytes(pixels)
        file_size = 14 + 40 + len(pixel_bytes)
        bmp_header = struct.pack("<2sIHHI", b"BM", file_size, 0, 0, 54)
        dib_header = struct.pack("<IiiHHIIiiII", 40, out_w, -out_h, 1, 24, 0, len(pixel_bytes), 2835, 2835, 0, 0)
        encoded = base64.b64encode(bmp_header + dib_header + pixel_bytes).decode("ascii")
        return {
            "ok": True,
            "dataUrl": "data:image/bmp;base64," + encoded,
            "width": out_w,
            "height": out_h,
            "screenWidth": screen_w,
            "screenHeight": screen_h,
            "capturedAt": int(time.time() * 1000),
            "stored": False,
            "message": "Screenshot locale acquisito su richiesta. Non è stato scritto su disco.",
        }
    finally:
        if old_bitmap and hdc_memory:
            gdi32.SelectObject(hdc_memory, old_bitmap)
        if bitmap:
            gdi32.DeleteObject(bitmap)
        if hdc_memory:
            gdi32.DeleteDC(hdc_memory)
        user32.ReleaseDC(None, hdc_screen)


def _computer_send_unicode_text(text: str) -> None:
    import ctypes

    class KEYBDINPUT(ctypes.Structure):
        _fields_ = [("wVk", ctypes.c_uint16), ("wScan", ctypes.c_uint16), ("dwFlags", ctypes.c_uint32),
                    ("time", ctypes.c_uint32), ("dwExtraInfo", ctypes.c_size_t)]

    class MOUSEINPUT(ctypes.Structure):
        _fields_ = [("dx", ctypes.c_int32), ("dy", ctypes.c_int32), ("mouseData", ctypes.c_uint32),
                    ("dwFlags", ctypes.c_uint32), ("time", ctypes.c_uint32), ("dwExtraInfo", ctypes.c_size_t)]

    class HARDWAREINPUT(ctypes.Structure):
        _fields_ = [("uMsg", ctypes.c_uint32), ("wParamL", ctypes.c_uint16), ("wParamH", ctypes.c_uint16)]

    class INPUTUNION(ctypes.Union):
        _fields_ = [("ki", KEYBDINPUT), ("mi", MOUSEINPUT), ("hi", HARDWAREINPUT)]

    class INPUT(ctypes.Structure):
        _anonymous_ = ("payload",)
        _fields_ = [("type", ctypes.c_uint32), ("payload", INPUTUNION)]

    user32 = ctypes.WinDLL("user32", use_last_error=True)
    user32.SendInput.argtypes = [ctypes.c_uint32, ctypes.POINTER(INPUT), ctypes.c_int]
    user32.SendInput.restype = ctypes.c_uint32
    events = []
    for char in text:
        codepoint = ord(char)
        units = [codepoint] if codepoint <= 0xFFFF else [0xD800 + ((codepoint - 0x10000) >> 10), 0xDC00 + ((codepoint - 0x10000) & 0x3FF)]
        for unit in units:
            events.append(INPUT(type=1, ki=KEYBDINPUT(0, unit, 0x0004, 0, 0)))
            events.append(INPUT(type=1, ki=KEYBDINPUT(0, unit, 0x0004 | 0x0002, 0, 0)))
    if not events:
        return
    buffer = (INPUT * len(events))(*events)
    sent = user32.SendInput(len(events), buffer, ctypes.sizeof(INPUT))
    if sent != len(events):
        raise RuntimeError("Windows ha bloccato l'inserimento del testo nella finestra attiva.")


def _computer_execute_action(payload: dict) -> dict:
    _require_computer_session(payload)
    action = str(payload.get("action", "")).strip().lower()
    allowed_actions = {"click", "type_text", "scroll", "press_key"}
    if action not in allowed_actions:
        raise ValueError("Azione computer non consentita. Sono ammessi solo click singolo, testo breve, scroll e tasti di navigazione.")
    import ctypes
    if action == "click":
        user32 = ctypes.WinDLL("user32", use_last_error=True)
        try:
            x, y = float(payload.get("x")), float(payload.get("y"))
        except (TypeError, ValueError):
            raise ValueError("Coordinate click non valide.")
        if not (math.isfinite(x) and math.isfinite(y) and 0 <= x <= 1 and 0 <= y <= 1):
            raise ValueError("Le coordinate devono essere percentuali comprese tra 0 e 1.")
        width, height = _computer_screen_size()
        px = max(0, min(width - 1, round(x * (width - 1))))
        py = max(0, min(height - 1, round(y * (height - 1))))
        user32.SetCursorPos.argtypes = [ctypes.c_int, ctypes.c_int]
        user32.SetCursorPos.restype = ctypes.c_bool
        user32.mouse_event.argtypes = [ctypes.c_uint32, ctypes.c_uint32, ctypes.c_uint32, ctypes.c_uint32, ctypes.c_size_t]
        if not user32.SetCursorPos(px, py):
            raise RuntimeError("Windows non ha permesso di spostare il puntatore.")
        time.sleep(0.06)
        user32.mouse_event(0x0002, 0, 0, 0, 0)  # left down
        time.sleep(0.035)
        user32.mouse_event(0x0004, 0, 0, 0, 0)  # left up
        return {"ok": True, "action": action, "x": x, "y": y, "message": "Singolo clic sinistro eseguito nella finestra desktop visibile."}
    if action == "type_text":
        text = str(payload.get("text", ""))
        if not text or len(text) > 250:
            raise ValueError("Il testo deve contenere da 1 a 250 caratteri.")
        if any(ord(char) < 32 for char in text):
            raise ValueError("Il testo contiene caratteri di controllo o invio non consentiti. Usa un passaggio separato e approvato per i tasti di navigazione.")
        _computer_send_unicode_text(text)
        return {"ok": True, "action": action, "characters": len(text), "message": "Testo inserito nella finestra attiva. Verifica il campo prima di procedere."}
    if action == "scroll":
        user32 = ctypes.WinDLL("user32", use_last_error=True)
        try:
            delta = int(payload.get("delta", 0))
        except (TypeError, ValueError):
            raise ValueError("Valore scroll non valido.")
        if delta == 0 or abs(delta) > 1200 or delta % 120 != 0:
            raise ValueError("Scroll consentito da 120 a 1200 unità, in passi da 120.")
        user32.mouse_event.argtypes = [ctypes.c_uint32, ctypes.c_uint32, ctypes.c_uint32, ctypes.c_uint32, ctypes.c_size_t]
        user32.mouse_event(0x0800, 0, 0, ctypes.c_uint32(delta).value, 0)
        return {"ok": True, "action": action, "delta": delta, "message": "Scorrimento eseguito nella posizione corrente del puntatore."}
    if action == "press_key":
        user32 = ctypes.WinDLL("user32", use_last_error=True)
        keys = {"enter": 0x0D, "tab": 0x09, "escape": 0x1B, "backspace": 0x08, "space": 0x20,
                "up": 0x26, "down": 0x28, "left": 0x25, "right": 0x27, "home": 0x24, "end": 0x23,
                "pageup": 0x21, "pagedown": 0x22}
        key = str(payload.get("key", "")).strip().lower()
        if key not in keys:
            raise ValueError("Tasto non consentito. Sono ammessi solo Enter, Tab, Esc, Backspace, Spazio e frecce di navigazione.")
        user32.keybd_event.argtypes = [ctypes.c_ubyte, ctypes.c_ubyte, ctypes.c_uint32, ctypes.c_size_t]
        user32.keybd_event(keys[key], 0, 0, 0)
        time.sleep(0.025)
        user32.keybd_event(keys[key], 0, 0x0002, 0)
        return {"ok": True, "action": action, "key": key, "message": "Tasto singolo inviato alla finestra attiva."}
    raise ValueError("Azione computer non consentita. Sono ammessi solo click singolo, testo, scroll e tasti di navigazione.")


def _computer_foreground_window_title() -> str:
    if os.name != "nt":
        return ""
    import ctypes
    user32 = ctypes.WinDLL("user32", use_last_error=True)
    user32.GetForegroundWindow.restype = ctypes.c_void_p
    hwnd = user32.GetForegroundWindow()
    if not hwnd:
        return ""
    user32.GetWindowTextLengthW.argtypes = [ctypes.c_void_p]
    user32.GetWindowTextLengthW.restype = ctypes.c_int
    user32.GetWindowTextW.argtypes = [ctypes.c_void_p, ctypes.c_wchar_p, ctypes.c_int]
    user32.GetWindowTextW.restype = ctypes.c_int
    length = max(0, min(1024, user32.GetWindowTextLengthW(hwnd)))
    buffer = ctypes.create_unicode_buffer(length + 2)
    user32.GetWindowTextW(hwnd, buffer, len(buffer))
    return buffer.value[:1024]


def _computer_execute_game_input(payload: dict) -> dict:
    """Send a short allowlisted game input and always release every held key."""
    _require_computer_session({"confirmed": True})
    if not COMPUTER_AUTOPILOT_ACTIVE or COMPUTER_AUTOPILOT_MODE != "game":
        raise RuntimeError("Input gioco consentito soltanto durante una missione Autopilot in modalità game.")
    if COMPUTER_AUTOPILOT_TARGET_APP == "minecraft":
        title = _computer_foreground_window_title()
        if "minecraft" not in title.lower():
            raise RuntimeError("Finestra Minecraft non in primo piano. Riporta Minecraft davanti; nessun input è stato inviato.")
    import ctypes
    key_map = {
        "w": 0x57, "a": 0x41, "s": 0x53, "d": 0x44,
        "space": 0x20, "shift": 0x10, "ctrl": 0x11,
        "e": 0x45, "q": 0x51, "escape": 0x1B, "enter": 0x0D,
        "tab": 0x09, "1": 0x31, "2": 0x32, "3": 0x33,
        "4": 0x34, "5": 0x35, "6": 0x36, "7": 0x37,
        "8": 0x38, "9": 0x39,
    }
    raw_keys = payload.get("keys", [])
    if not isinstance(raw_keys, list) or len(raw_keys) > 4:
        raise ValueError("La lista tasti gioco deve contenere al massimo quattro tasti.")
    keys = []
    for raw in raw_keys:
        key = str(raw).strip().lower()
        if key not in key_map:
            raise ValueError("Tasto gioco non consentito.")
        if key not in keys:
            keys.append(key)
    try:
        duration = int(payload.get("durationMs", 350))
        mouse_dx = int(payload.get("mouseDx", 0))
        mouse_dy = int(payload.get("mouseDy", 0))
    except (TypeError, ValueError):
        raise ValueError("Durata o movimento mouse non valido.")
    if duration < 40 or duration > 1500:
        raise ValueError("Ogni input gioco può durare da 40 a 1500 ms.")
    if abs(mouse_dx) > 450 or abs(mouse_dy) > 450:
        raise ValueError("Movimento mouse oltre il limite consentito.")
    click = str(payload.get("click", "none")).strip().lower()
    if click not in {"none", "left", "right"}:
        raise ValueError("Click gioco non consentito.")
    if not keys and not mouse_dx and not mouse_dy and click == "none":
        raise ValueError("Input gioco vuoto.")
    user32 = ctypes.WinDLL("user32", use_last_error=True)
    user32.keybd_event.argtypes = [ctypes.c_ubyte, ctypes.c_ubyte, ctypes.c_uint32, ctypes.c_size_t]
    user32.mouse_event.argtypes = [ctypes.c_uint32, ctypes.c_uint32, ctypes.c_uint32, ctypes.c_uint32, ctypes.c_size_t]
    down = 0
    try:
        for key in keys:
            user32.keybd_event(key_map[key], 0, 0, 0)
            down += 1
        if mouse_dx or mouse_dy:
            user32.mouse_event(0x0001, ctypes.c_uint32(mouse_dx).value, ctypes.c_uint32(mouse_dy).value, 0, 0)
        if click != "none":
            flag_down, flag_up = ((0x0002, 0x0004) if click == "left" else (0x0008, 0x0010))
            user32.mouse_event(flag_down, 0, 0, 0, 0)
            time.sleep(0.025)
            user32.mouse_event(flag_up, 0, 0, 0, 0)
        deadline = time.monotonic() + duration / 1000.0
        while time.monotonic() < deadline:
            now = time.monotonic()
            if COMPUTER_AUTOPILOT_STOP.is_set() or now >= COMPUTER_AUTOPILOT_DEADLINE:
                break
            time.sleep(min(0.025, max(0.0, min(deadline, COMPUTER_AUTOPILOT_DEADLINE) - now)))
    finally:
        for key in reversed(keys[:down]):
            user32.keybd_event(key_map[key], 0, 0x0002, 0)
    if time.monotonic() >= COMPUTER_AUTOPILOT_DEADLINE:
        _computer_autopilot_stop()
        raise RuntimeError("Limite massimo Autopilot raggiunto durante l'input; tasti rilasciati.")
    if COMPUTER_AUTOPILOT_STOP.is_set():
        raise RuntimeError("STOP ricevuto durante l'input gioco; tasti rilasciati.")
    with COMPUTER_SESSION_LOCK:
        global COMPUTER_AUTOPILOT_STEPS
        COMPUTER_AUTOPILOT_STEPS += 1
    return {"ok": True, "action": "game_input", "keys": keys, "durationMs": duration, "mouseDx": mouse_dx, "mouseDy": mouse_dy, "click": click, "message": "Input gioco inviato e tutti i tasti rilasciati."}


def _computer_execute_autopilot_action(payload: dict) -> dict:
    _require_computer_session({"confirmed": True})
    if not COMPUTER_AUTOPILOT_ACTIVE:
        raise RuntimeError("Autopilot non attivo o già fermato.")
    if COMPUTER_AUTOPILOT_MODE == "game_observer":
        raise RuntimeError("FOG GAME OBJECTIVE TRACKER è in sola osservazione: non invia tasti, mouse o clic ai giochi.")
    if COMPUTER_AUTOPILOT_MODE == "game":
        if str(payload.get("action", "")).strip().lower() != "game_input":
            raise ValueError("In modalità gioco sono ammessi soltanto input di gioco brevi e limitati.")
        return _computer_execute_game_input(payload)
    if COMPUTER_AUTOPILOT_MODE != "desktop":
        raise RuntimeError("Profilo Autopilot non valido.")
    action = str(payload.get("action", "")).strip().lower()
    if action not in {"click", "type_text", "scroll", "press_key"}:
        raise ValueError("Azione Autopilot desktop non consentita.")
    if action == "type_text":
        text_value = str(payload.get("text", ""))
        if len(text_value) > 120 or not text_value or any(ord(char) < 32 for char in text_value):
            raise ValueError("Autopilot accetta soltanto testo breve, senza invii o caratteri di controllo.")
        if re.search(r"(?i)password|passphrase|api[_ -]?key|access[_ -]?token|secret|codice di verifica", text_value):
            raise ValueError("Autopilot non inserisce password, chiavi o codici privati.")
    if action == "press_key":
        key = str(payload.get("key", "")).strip().lower()
        if key not in {"tab", "escape", "space", "up", "down", "left", "right", "home", "end", "pageup", "pagedown"}:
            raise ValueError("In Autopilot desktop non è consentito inviare Enter o Backspace automaticamente.")
    result = _computer_execute_action({**payload, "confirmed": True})
    with COMPUTER_SESSION_LOCK:
        global COMPUTER_AUTOPILOT_STEPS
        COMPUTER_AUTOPILOT_STEPS += 1
    return result


def _start_emergency_hotkey_listener() -> bool:
    """Register a global Windows stop: Ctrl+Alt+F12, independent of browser focus."""
    global COMPUTER_EMERGENCY_HOTKEY_AVAILABLE
    COMPUTER_EMERGENCY_HOTKEY_AVAILABLE = False
    if os.name != "nt":
        return False
    ready = threading.Event()
    registration = {"ok": False}
    def listen() -> None:
        import ctypes
        from ctypes import wintypes
        user32 = ctypes.WinDLL("user32", use_last_error=True)
        hotkey_id = 0x4A52
        MOD_ALT, MOD_CONTROL, MOD_NOREPEAT = 0x0001, 0x0002, 0x4000
        VK_F12 = 0x7B
        if not user32.RegisterHotKey(None, hotkey_id, MOD_CONTROL | MOD_ALT | MOD_NOREPEAT, VK_F12):
            ready.set()
            return
        registration["ok"] = True
        ready.set()
        class MSG(ctypes.Structure):
            _fields_ = [("hwnd", wintypes.HWND), ("message", wintypes.UINT), ("wParam", wintypes.WPARAM), ("lParam", wintypes.LPARAM), ("time", wintypes.DWORD), ("pt", wintypes.POINT)]
        message = MSG()
        try:
            while user32.GetMessageW(ctypes.byref(message), None, 0, 0) > 0:
                if message.message == 0x0312 and message.wParam == hotkey_id:
                    _computer_autopilot_stop()
        finally:
            user32.UnregisterHotKey(None, hotkey_id)
            registration["ok"] = False
    threading.Thread(target=listen, name="JARVIS-Autopilot-Emergency-Stop", daemon=True).start()
    ready.wait(2.0)
    COMPUTER_EMERGENCY_HOTKEY_AVAILABLE = bool(registration["ok"])
    return COMPUTER_EMERGENCY_HOTKEY_AVAILABLE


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

    def _computer_owner_verified(self, data: dict) -> bool:
        """Ask the paired JARVIS origin to verify a live OWNER session.

        The local agent never trusts a role value supplied by the browser. The
        Cloudflare owner endpoint signs the role and remains the source of truth.
        """
        token = str(data.get("ownerSessionToken", "")).strip()
        origin = self._origin()
        if not token or len(token) < 40 or len(token) > 4096 or origin not in BASE_ALLOWED_ORIGINS:
            return False
        if not re.fullmatch(r"[A-Za-z0-9._-]+", token):
            return False
        endpoint = origin + "/api/owner/status"
        request = URLRequest(endpoint, headers={
            "Accept": "application/json",
            "Authorization": "Bearer " + token,
            "Origin": origin,
            "Cache-Control": "no-store",
        })
        class RejectRedirects(HTTPRedirectHandler):
            # Never forward a bearer token to a redirected destination.
            def redirect_request(self, req, fp, code, msg, headers, new_url):
                return None

        try:
            with build_opener(RejectRedirects()).open(request, timeout=4) as response:
                final = urlsplit(response.geturl())
                expected = urlsplit(origin)
                if final.scheme != expected.scheme or final.netloc != expected.netloc:
                    return False
                payload = json.loads(response.read(96_000).decode("utf-8"))
            owner = payload.get("owner") if isinstance(payload, dict) else None
            return bool(payload.get("ok") is True and payload.get("authorized") is True and isinstance(owner, dict) and owner.get("role") == "owner")
        except Exception:
            return False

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
                "actions": ["open_app", "open_url", "open_calendar", "open_meet", "create_meet_draft", "open_folder", "morsechat_open", "morsechat_status", "morsechat_send", "morsechat_stop", "computer_session_start", "computer_session_stop", "computer_capture", "computer_click", "computer_type_text", "computer_scroll", "computer_press_key", "computer_autopilot_start", "computer_autopilot_stop", "computer_autopilot_action", "minecraft", *MEDIA_KEYS],
                "apps": sorted([*APP_COMMANDS, "settings"]),
                "computerPilot": _computer_session_status(),
                "networkScope": "127.0.0.1 only",
                "screenCapture": "on demand only; no disk storage",
            })
            return
        if parsed.path == "/computer/status":
            if not self._authorized():
                self._send({"ok": False, "error": "Agente non associato a questa sessione Jarvis."}, 401)
                return
            self._send(_computer_session_status())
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
        if parsed.path.startswith("/computer/"):
            if not self._authorized():
                self._send({"ok": False, "error": "Agente non associato. Collega prima Jarvis con il PIN locale."}, 401)
                return
            try:
                if parsed.path == "/computer/session":
                    operation = str(data.get("action", "")).strip().lower()
                    if operation == "start":
                        if not self._computer_owner_verified(data):
                            self._send({"ok": False, "error": "FOG COMPUTER PILOT richiede una sessione OWNER valida verificata dal server. Greg e i profili standard non sono autorizzati al controllo del PC."}, 403)
                            return
                        result = _computer_session_start(data)
                    elif operation == "stop":
                        # Emergency stop is always available to the paired local browser.
                        result = _computer_session_stop(data)
                    else:
                        raise ValueError("Operazione sessione non riconosciuta.")
                elif parsed.path == "/computer/autopilot":
                    operation = str(data.get("action", "")).strip().lower()
                    if operation == "stop":
                        result = _computer_autopilot_stop()
                    elif operation == "start":
                        if not self._computer_owner_verified(data):
                            self._send({"ok": False, "error": "Autopilot richiede una sessione OWNER valida. Greg e gli account standard non possono controllare il PC."}, 403)
                            return
                        result = _computer_autopilot_start(data)
                    elif operation == "status":
                        if not self._computer_owner_verified(data):
                            self._send({"ok": False, "error": "Stato Autopilot riservato al proprietario principale."}, 403)
                            return
                        result = _computer_session_status()
                    else:
                        raise ValueError("Operazione Autopilot non riconosciuta.")
                elif parsed.path == "/computer/auto-action":
                    if not self._computer_owner_verified(data):
                        self._send({"ok": False, "error": "Input Autopilot negato: serve una sessione OWNER valida."}, 403)
                        return
                    if data.get("confirmed") is not True:
                        raise ValueError("La richiesta non appartiene a una missione Autopilot autorizzata.")
                    result = _computer_execute_autopilot_action(data)
                elif parsed.path == "/computer/capture":
                    if not self._computer_owner_verified(data):
                        self._send({"ok": False, "error": "Screenshot negato: è richiesta una sessione OWNER valida verificata dal server."}, 403)
                        return
                    if data.get("confirmed") is not True:
                        raise ValueError("La cattura schermo richiede un comando esplicito dell'utente.")
                    result = _capture_screen_bmp()
                elif parsed.path == "/computer/action":
                    if not self._computer_owner_verified(data):
                        self._send({"ok": False, "error": "Azione negata: è richiesta una sessione OWNER valida verificata dal server."}, 403)
                        return
                    result = _computer_execute_action(data)
                else:
                    self._send({"ok": False, "error": "Endpoint computer non trovato."}, 404)
                    return
                self._send(result)
            except ValueError as exc:
                self._send({"ok": False, "error": str(exc)}, 400)
            except RuntimeError as exc:
                self._send({"ok": False, "error": str(exc)}, 409)
            except OSError as exc:
                self._send({"ok": False, "error": "Azione Windows non riuscita: " + str(exc)[:180]}, 500)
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
        print(f"JARVIS Desktop Agent {BUILD} è destinato a Windows.")
    server = ThreadingHTTPServer((HOST, PORT), AgentHandler)
    server.daemon_threads = True
    emergency_hotkey = _start_emergency_hotkey_listener()
    print("=" * 64)
    print(f" JARVIS // FOG DESKTOP AGENT {BUILD}")
    print("=" * 64)
    print(f"Servizio locale: http://{HOST}:{PORT}")
    print(f"PIN DI ASSOCIAZIONE (valido 15 minuti): {PAIRING_PIN}")
    print("Apri Jarvis, vai in STRUMENTI > FOG DESKTOP PILOT e inserisci il PIN.")
    print("Il servizio ascolta soltanto su 127.0.0.1. Nessuna porta LAN o accesso remoto.")
    print("CTRL+C per fermare l'agente.")
    if emergency_hotkey:
        print("STOP GLOBALE AUTOPILOT: CTRL+ALT+F12 (funziona anche con Minecraft in primo piano).")
    print("=" * 64)
    try:
        server.serve_forever(poll_interval=0.25)
    except KeyboardInterrupt:
        print("\nJARVIS Desktop Agent arrestato.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
