# FogSignal MorseChat bridge core, reused under the included MIT license.
from __future__ import annotations

import argparse
import ctypes
import json
import os
import socket
import subprocess
import sys
import threading
import time
import unicodedata
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit
from pathlib import Path

ROOT = Path(__file__).resolve().parent
WEB_ROOT = ROOT / "public"
START_PORT = 10000
END_PORT = 10100


# Standard International Morse, used only for the explicitly confirmed MorseChat sender.
MORSE_CODES = {
    "A": ".-", "B": "-...", "C": "-.-.", "D": "-..", "E": ".", "F": "..-.",
    "G": "--.", "H": "....", "I": "..", "J": ".---", "K": "-.-", "L": ".-..",
    "M": "--", "N": "-.", "O": "---", "P": ".--.", "Q": "--.-", "R": ".-.",
    "S": "...", "T": "-", "U": "..-", "V": "...-", "W": ".--", "X": "-..-",
    "Y": "-.--", "Z": "--..", "0": "-----", "1": ".----", "2": "..---",
    "3": "...--", "4": "....-", "5": ".....", "6": "-....", "7": "--...",
    "8": "---..", "9": "----.", "&": ".-...", "'": ".----.", "@": ".--.-.",
    "!": "-.-.--", "(": "-.--.", ")": "-.--.-", ":": "---...", ",": "--..--",
    "=": "-...-", "-": "-....-", "+": ".-.-.", '"': ".-..-.", "?": "..--..",
    "/": "-..-.", ";": "-.-.-.", "_": "..--.-", ".": ".-.-.-",
}
_morse_send_lock = threading.Lock()
_morse_send_cancel = threading.Event()


def normalize_morse_message(message: object) -> str:
    """Normalize a user message and reject characters which cannot be keyed in standard Morse."""
    if not isinstance(message, str):
        raise ValueError("message_required")
    text = unicodedata.normalize("NFD", message).upper()
    text = "".join(ch for ch in text if not unicodedata.combining(ch))
    text = text.replace("Æ", "AE").replace("Œ", "OE").replace("ß", "SS")
    text = " ".join(text.split())
    if not text:
        raise ValueError("message_required")
    if len(text) > 160:
        raise ValueError("message_too_long")
    unsupported = sorted({ch for ch in text if ch not in MORSE_CODES and ch != " "})
    if unsupported:
        raise ValueError("unsupported_characters")
    return text


def morse_words_for_message(message: object) -> list[list[str]]:
    """Return Morse symbols grouped by word, after validating user text."""
    normalized = normalize_morse_message(message)
    return [[MORSE_CODES[character] for character in word] for word in normalized.split(" ")]


def _find_morsechat_window() -> tuple[int | None, bool]:
    """Find a dedicated visible Windows window titled for MorseChat; never target a random window."""
    if os.name != "nt":
        return None, False
    from ctypes import wintypes

    user32 = ctypes.WinDLL("user32", use_last_error=True)
    matches: list[int] = []
    EnumWindowsProc = ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.HWND, wintypes.LPARAM)
    user32.EnumWindows.argtypes = [EnumWindowsProc, wintypes.LPARAM]
    user32.EnumWindows.restype = wintypes.BOOL
    user32.IsWindowVisible.argtypes = [wintypes.HWND]
    user32.IsWindowVisible.restype = wintypes.BOOL
    user32.GetWindowTextLengthW.argtypes = [wintypes.HWND]
    user32.GetWindowTextLengthW.restype = ctypes.c_int
    user32.GetWindowTextW.argtypes = [wintypes.HWND, wintypes.LPWSTR, ctypes.c_int]
    user32.GetWindowTextW.restype = ctypes.c_int

    def callback(hwnd: int, _lparam: int) -> bool:
        if not user32.IsWindowVisible(hwnd):
            return True
        length = user32.GetWindowTextLengthW(hwnd)
        if length <= 0:
            return True
        title_buffer = ctypes.create_unicode_buffer(length + 1)
        user32.GetWindowTextW(hwnd, title_buffer, length + 1)
        title = title_buffer.value.casefold()
        if "morsechat" in title or "morse chat" in title or "morse.halb.it" in title:
            matches.append(int(hwnd))
        return True

    user32.EnumWindows(EnumWindowsProc(callback), 0)
    # Refuse ambiguous matches rather than risking sending to the wrong window.
    if len(matches) != 1:
        return (matches[0], True) if len(matches) == 1 else (None, bool(matches))
    return matches[0], True


def _activate_window(hwnd: int) -> bool:
    """Raise the identified MorseChat window and verify it became foreground before sending keys."""
    if os.name != "nt":
        return False
    from ctypes import wintypes

    user32 = ctypes.WinDLL("user32", use_last_error=True)
    kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)
    user32.GetForegroundWindow.restype = wintypes.HWND
    user32.GetWindowThreadProcessId.argtypes = [wintypes.HWND, ctypes.POINTER(wintypes.DWORD)]
    user32.GetWindowThreadProcessId.restype = wintypes.DWORD
    user32.AttachThreadInput.argtypes = [wintypes.DWORD, wintypes.DWORD, wintypes.BOOL]
    user32.AttachThreadInput.restype = wintypes.BOOL
    user32.ShowWindow.argtypes = [wintypes.HWND, ctypes.c_int]
    user32.ShowWindow.restype = wintypes.BOOL
    user32.BringWindowToTop.argtypes = [wintypes.HWND]
    user32.BringWindowToTop.restype = wintypes.BOOL
    user32.SetForegroundWindow.argtypes = [wintypes.HWND]
    user32.SetForegroundWindow.restype = wintypes.BOOL
    user32.SetActiveWindow.argtypes = [wintypes.HWND]
    user32.SetActiveWindow.restype = wintypes.HWND
    user32.SetFocus.argtypes = [wintypes.HWND]
    user32.SetFocus.restype = wintypes.HWND
    kernel32.GetCurrentThreadId.restype = wintypes.DWORD
    foreground = user32.GetForegroundWindow()
    current_thread = kernel32.GetCurrentThreadId()
    target_thread = user32.GetWindowThreadProcessId(hwnd, None)
    foreground_thread = user32.GetWindowThreadProcessId(foreground, None) if foreground else 0
    attached: list[int] = []
    try:
        for thread_id in {target_thread, foreground_thread}:
            if thread_id and thread_id != current_thread:
                if user32.AttachThreadInput(current_thread, thread_id, True):
                    attached.append(thread_id)
        user32.ShowWindow(hwnd, 9)  # SW_RESTORE
        user32.BringWindowToTop(hwnd)
        user32.SetForegroundWindow(hwnd)
        user32.SetActiveWindow(hwnd)
        user32.SetFocus(hwnd)
    finally:
        for thread_id in reversed(attached):
            user32.AttachThreadInput(current_thread, thread_id, False)
    time.sleep(0.28)
    return int(user32.GetForegroundWindow() or 0) == int(hwnd)


def _send_space_key(down: bool) -> None:
    """Send a genuine Space key down/up to the currently foreground MorseChat window."""
    if os.name != "nt":
        raise OSError("windows_only")
    from ctypes import wintypes

    class KEYBDINPUT(ctypes.Structure):
        _fields_ = [
            ("wVk", wintypes.WORD),
            ("wScan", wintypes.WORD),
            ("dwFlags", wintypes.DWORD),
            ("time", wintypes.DWORD),
            ("dwExtraInfo", ctypes.c_size_t),
        ]

    class MOUSEINPUT(ctypes.Structure):
        _fields_ = [
            ("dx", wintypes.LONG), ("dy", wintypes.LONG),
            ("mouseData", wintypes.DWORD), ("dwFlags", wintypes.DWORD),
            ("time", wintypes.DWORD), ("dwExtraInfo", ctypes.c_size_t),
        ]

    class HARDWAREINPUT(ctypes.Structure):
        _fields_ = [("uMsg", wintypes.DWORD), ("wParamL", wintypes.WORD), ("wParamH", wintypes.WORD)]

    class INPUT_UNION(ctypes.Union):
        _fields_ = [("mi", MOUSEINPUT), ("ki", KEYBDINPUT), ("hi", HARDWAREINPUT)]

    class INPUT(ctypes.Structure):
        _anonymous_ = ("union",)
        _fields_ = [("type", wintypes.DWORD), ("union", INPUT_UNION)]

    KEYEVENTF_KEYUP = 0x0002
    item = INPUT(type=1, ki=KEYBDINPUT(wVk=0x20, wScan=0, dwFlags=KEYEVENTF_KEYUP if not down else 0, time=0, dwExtraInfo=0))
    user32 = ctypes.WinDLL("user32", use_last_error=True)
    user32.SendInput.argtypes = [wintypes.UINT, ctypes.POINTER(INPUT), ctypes.c_int]
    user32.SendInput.restype = wintypes.UINT
    sent = user32.SendInput(1, ctypes.byref(item), ctypes.sizeof(INPUT))
    if sent != 1:
        raise OSError(ctypes.get_last_error(), "Windows could not send a keyboard event")


def _is_foreground_window(hwnd: int) -> bool:
    """Check focus before every Morse pulse so we stop if the user changes windows."""
    if os.name != "nt":
        return False
    from ctypes import wintypes

    user32 = ctypes.WinDLL("user32", use_last_error=True)
    user32.GetForegroundWindow.restype = wintypes.HWND
    return int(user32.GetForegroundWindow() or 0) == int(hwnd)


def transmit_morsechat_message(message: object, wpm: object, confirmed: object) -> dict[str, object]:
    """Send one Morse text after explicit confirmation and strict window targeting."""
    if not confirmed:
        return {"ok": False, "code": "confirmation_required", "message": "Confirm the target room before sending."}
    if os.name != "nt":
        return {"ok": False, "code": "windows_only", "message": "Direct keyboard sending is available on Windows only."}
    try:
        words = morse_words_for_message(message)
    except ValueError as exc:
        return {"ok": False, "code": str(exc), "message": "Message is empty, too long, or contains unsupported characters."}
    try:
        speed = max(5, min(25, int(wpm)))
    except (TypeError, ValueError):
        speed = 12
    hwnd, matched = _find_morsechat_window()
    if hwnd is None:
        code = "window_ambiguous" if matched else "window_not_found"
        return {"ok": False, "code": code, "message": "Open exactly one dedicated MorseChat window before sending."}
    if not _morse_send_lock.acquire(blocking=False):
        return {"ok": False, "code": "send_busy", "message": "A MorseChat transmission is already in progress."}
    try:
        _morse_send_cancel.clear()
        if not _activate_window(hwnd):
            return {"ok": False, "code": "window_not_foreground", "message": "Could not safely focus the MorseChat window; no keys were sent."}
        unit = 1.2 / speed
        symbols_sent = 0
        for wi, word in enumerate(words):
            for ci, encoded_char in enumerate(word):
                for si, symbol in enumerate(encoded_char):
                    if _morse_send_cancel.is_set():
                        return {"ok": False, "code": "send_cancelled", "message": "Transmission was cancelled."}
                    if not _is_foreground_window(hwnd):
                        return {"ok": False, "code": "window_focus_lost", "message": "MorseChat lost focus; the transmission was stopped."}
                    _send_space_key(True)
                    try:
                        cancelled = _morse_send_cancel.wait(unit * (1 if symbol == "." else 3))
                        focus_lost = not _is_foreground_window(hwnd)
                    finally:
                        _send_space_key(False)
                    if cancelled:
                        return {"ok": False, "code": "send_cancelled", "message": "Transmission was cancelled."}
                    if focus_lost:
                        return {"ok": False, "code": "window_focus_lost", "message": "MorseChat lost focus; the transmission was stopped."}
                    symbols_sent += 1
                    if si < len(encoded_char) - 1:
                        gap_units = 1
                    elif ci < len(word) - 1:
                        gap_units = 3
                    elif wi < len(words) - 1:
                        gap_units = 7
                    else:
                        gap_units = 0
                    if gap_units and _morse_send_cancel.wait(unit * gap_units):
                        return {"ok": False, "code": "send_cancelled", "message": "Transmission was cancelled."}
        return {"ok": True, "code": "sent", "message": "Morse sequence sent to the focused MorseChat window.", "symbols": symbols_sent, "wpm": speed}
    except Exception as exc:
        # Leave the key released even if timing or focus fails unexpectedly.
        try:
            _send_space_key(False)
        except Exception:
            pass
        return {"ok": False, "code": "send_failed", "message": f"MorseChat send failed safely ({type(exc).__name__})."}
    finally:
        _morse_send_lock.release()


