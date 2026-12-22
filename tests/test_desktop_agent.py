from __future__ import annotations

import unittest
import json
import threading
import time
from http.server import ThreadingHTTPServer
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from urllib.parse import parse_qs, urlsplit
from unittest.mock import patch

import desktop_agent


class DesktopAgentValidationTests(unittest.TestCase):
    def test_agent_uses_jarvis_dedicated_loopback_port(self):
        from pathlib import Path
        root = Path(__file__).resolve().parents[1]
        self.assertEqual(desktop_agent.HOST, "127.0.0.1")
        self.assertEqual(desktop_agent.PORT, 18765)
        html = (root / "public/index.html").read_text(encoding="utf-8")
        self.assertIn("http://127.0.0.1:18765", html)
        self.assertNotIn("http://127.0.0.1:8765", html)
        headers = (root / "public/_headers").read_text(encoding="utf-8")
        self.assertIn("http://127.0.0.1:18765", headers)
        server = (root / "server.py").read_text(encoding="utf-8")
        self.assertIn("http://127.0.0.1:18765", server)

    def test_calendar_draft_url_includes_time_title_attendees_and_timezone(self):
        url = desktop_agent.build_calendar_draft_url({
            "title": "Meet progetto Jarvis",
            "start": "2026-12-22T16:00",
            "end": "2026-12-22T16:45",
            "attendees": "michele@example.com, lorenzo@example.com",
            "details": "Revisione del progetto",
        })
        parsed = parse_qs(urlsplit(url).query)
        self.assertEqual(parsed["action"], ["TEMPLATE"])
        self.assertEqual(parsed["text"], ["Meet progetto Jarvis"])
        self.assertEqual(parsed["add"], ["michele@example.com,lorenzo@example.com"])
        self.assertEqual(parsed["ctz"], ["Europe/Rome"])
        self.assertTrue(parsed["dates"][0].startswith("20261222T150000Z/20261222T154500Z"))

    def test_calendar_draft_rejects_missing_invitees(self):
        with self.assertRaisesRegex(ValueError, "almeno un indirizzo"):
            desktop_agent.build_calendar_draft_url({
                "title": "Test", "start": "2026-12-22T16:00", "end": "2026-12-22T16:30", "attendees": ""
            })

    def test_calendar_draft_rejects_invalid_email(self):
        with self.assertRaisesRegex(ValueError, "Indirizzo email non valido"):
            desktop_agent.build_calendar_draft_url({
                "title": "Test", "start": "2026-12-22T16:00", "end": "2026-12-22T16:30", "attendees": "michele@"
            })

    def test_calendar_draft_rejects_invalid_time_range(self):
        with self.assertRaisesRegex(ValueError, "fine deve essere successivo"):
            desktop_agent.build_calendar_draft_url({
                "title": "Test", "start": "2026-12-22T16:30", "end": "2026-12-22T16:00", "attendees": "michele@example.com"
            })

    def test_calendar_draft_rejects_too_many_attendees(self):
        emails = ",".join(f"person{i}@example.com" for i in range(11))
        with self.assertRaisesRegex(ValueError, "massimo 10"):
            desktop_agent.build_calendar_draft_url({
                "title": "Test", "start": "2026-12-22T16:00", "end": "2026-12-22T16:30", "attendees": emails
            })

    def test_action_requires_explicit_confirmation(self):
        with self.assertRaisesRegex(ValueError, "conferma esplicita"):
            desktop_agent.execute_action({"action": "open_meet", "confirmed": False})

    def test_unknown_action_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "non riconosciuta"):
            desktop_agent.execute_action({"action": "run_shell", "confirmed": True})

    def test_calendar_draft_opens_only_after_explicit_confirmation(self):
        payload = {
            "action": "create_meet_draft", "confirmed": True, "title": "Meet",
            "start": "2026-12-22T16:00", "end": "2026-12-22T16:30", "attendees": "michele@example.com"
        }
        with patch.object(desktop_agent.webbrowser, "open", return_value=True) as open_browser:
            result = desktop_agent.execute_action(payload)
        self.assertTrue(result["draftOpened"])
        self.assertIn("Nessun invito è stato inviato", result["message"])
        open_browser.assert_called_once()

    def test_open_url_rejects_non_web_schemes(self):
        with self.assertRaisesRegex(ValueError, "HTTP o HTTPS"):
            desktop_agent._open_url("file:///C:/Windows/win.ini")


class DesktopAgentHttpTests(unittest.TestCase):
    def setUp(self):
        self.origin = "https://jarvis-6c5.pages.dev"
        self.server = ThreadingHTTPServer(("127.0.0.1", 0), desktop_agent.AgentHandler)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.base = f"http://127.0.0.1:{self.server.server_port}"
        self.patchers = [
            patch.object(desktop_agent, "BASE_ALLOWED_ORIGINS", {self.origin}),
            patch.object(desktop_agent, "PAIRING_PIN", "481205"),
            patch.object(desktop_agent, "PAIRING_CREATED_AT", time.time()),
            patch.object(desktop_agent, "PAIRING_ATTEMPTS", 0),
            patch.object(desktop_agent, "PAIRING_USED", False),
            patch.object(desktop_agent, "AGENT_TOKEN", "test-agent-token-" + "x" * 40),
        ]
        for item in self.patchers:
            item.start()

    def tearDown(self):
        for item in reversed(self.patchers):
            item.stop()
        self.server.shutdown()
        self.server.server_close()
        self.thread.join(timeout=2)

    def test_allowed_pages_origin_can_health_check_pair_and_read_status(self):
        req = Request(self.base + "/health", headers={"Origin": self.origin})
        with urlopen(req, timeout=3) as response:
            health = json.loads(response.read().decode())
            self.assertEqual(response.headers.get("Access-Control-Allow-Origin"), self.origin)
        self.assertTrue(health["pairingRequired"])

        pair_req = Request(
            self.base + "/pair",
            data=json.dumps({"pin": "481205"}).encode(),
            headers={"Origin": self.origin, "Content-Type": "application/json"},
            method="POST",
        )
        with urlopen(pair_req, timeout=3) as response:
            paired = json.loads(response.read().decode())
        self.assertEqual(paired["token"], desktop_agent.AGENT_TOKEN)

        status_req = Request(self.base + "/status", headers={"Origin": self.origin, "Authorization": "Bearer " + desktop_agent.AGENT_TOKEN})
        with urlopen(status_req, timeout=3) as response:
            status = json.loads(response.read().decode())
        self.assertIn("create_meet_draft", status["actions"])

    def test_unapproved_web_origin_is_rejected(self):
        req = Request(self.base + "/health", headers={"Origin": "https://attacker.invalid"})
        with self.assertRaises(HTTPError) as caught:
            urlopen(req, timeout=3)
        self.assertEqual(caught.exception.code, 403)

    def test_pairing_pin_is_one_time(self):
        def pair():
            req = Request(
                self.base + "/pair",
                data=json.dumps({"pin": "481205"}).encode(),
                headers={"Origin": self.origin, "Content-Type": "application/json"},
                method="POST",
            )
            return urlopen(req, timeout=3)
        with pair() as response:
            self.assertEqual(response.status, 200)
        with self.assertRaises(HTTPError) as caught:
            pair()
        self.assertEqual(caught.exception.code, 410)

    def test_tools_modal_exposes_agent_pairing_and_calendar_draft(self):
        from pathlib import Path
        root = Path(__file__).resolve().parents[1]
        html = (root / "public/index.html").read_text(encoding="utf-8")
        self.assertIn('id="desktopAgentSection"', html)
        self.assertIn('id="desktopAgentConnect"', html)
        self.assertIn('id="desktopAgentMeetDraft"', html)
        self.assertIn("targetAddressSpace:'loopback'", html)

    def test_browser_remembers_and_auto_restores_desktop_agent_pairing(self):
        from pathlib import Path
        root = Path(__file__).resolve().parents[1]
        html = (root / "public/index.html").read_text(encoding="utf-8")
        self.assertIn("jarvis.desktopAgent.token.v1", html)
        self.assertIn("jarvis.desktopAgent.device.v1", html)
        self.assertIn("localStorage.setItem(DESKTOP_AGENT_TOKEN_KEY,paired.token)", html)
        self.assertIn("window.setTimeout(()=>{void desktopAgentRefresh({quiet:true});},350)", html)
        self.assertIn("DISPOSITIVO RICORDATO · AGENTE NON RAGGIUNGIBILE", html)
        self.assertIn("void desktopAgentRefresh();", html)
        self.assertIn("localStorage.removeItem(DESKTOP_AGENT_DEVICE_KEY)", html)
        self.assertEqual(html.count("localStorage.removeItem(DESKTOP_AGENT_TOKEN_KEY)"), 1)


if __name__ == "__main__":
    unittest.main()
