import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

class Release5182Tests(unittest.TestCase):
    def test_interactive_google_chat_bot_removed(self):
        self.assertFalse((ROOT / "functions/api/google-chat/bot.js").exists())
        middleware = (ROOT / "functions/_middleware.js").read_text(encoding="utf-8")
        self.assertNotIn("/api/google-chat/bot", middleware)
        status = (ROOT / "functions/api/owner/status.js").read_text(encoding="utf-8")
        health = (ROOT / "functions/api/owner/health.js").read_text(encoding="utf-8")
        self.assertNotIn("GOOGLE_CHAT_BOT_", status + health)
        self.assertIn("GOOGLE_CHAT_WEBHOOK_URL", health)

    def test_three_js_import_map_and_viewer_auth(self):
        viewer = (ROOT / "public/viewer3d.html").read_text(encoding="utf-8")
        self.assertIn('"three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js"', viewer)
        self.assertIn('type="importmap"', viewer)
        self.assertIn("window.__viewerOwnerReady", viewer)
        self.assertIn("/api/owner/status", viewer)

    def test_prime_three_d_route(self):
        page = (ROOT / "public/index.html").read_text(encoding="utf-8")
        self.assertIn("'three-d':{label:'APRI 3D VIEWER',href:'/viewer3d.html'}", page)
        self.assertIn("location.assign(action.href)", page)

    def test_tembed_provisioning_and_workflow(self):
        fw = ROOT / "firmware/FOGLABS_T_EMBED_OS/src/main.cpp"
        src = fw.read_text(encoding="utf-8")
        self.assertIn("startProvisioningPortal", src)
        self.assertIn("Preferences", src)
        self.assertIn("192.168.4.1", src)
        self.assertIn("deviceAuthToken", src)
        self.assertIn("GPIO outputs disabled", src)
        ini = (ROOT / "firmware/FOGLABS_T_EMBED_OS/platformio.ini").read_text(encoding="utf-8")
        self.assertIn("jarvis_mini_tembed", ini)
        workflow = (ROOT / ".github/workflows/build-foglabs-t-embed.yml").read_text(encoding="utf-8")
        self.assertIn("package_tembed_firmware.py", workflow)
        self.assertIn("jarvis-mini-t-embed-base", workflow)

if __name__ == "__main__":
    unittest.main()
