import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

class OwnerPrimeTests(unittest.TestCase):
    def read(self, rel):
        return (ROOT / rel).read_text(encoding="utf-8")

    def test_owner_api_routes_exist_and_validate_session(self):
        for name in ("status", "manifest", "health"):
            source = self.read(f"functions/api/owner/{name}.js")
            self.assertIn("verifyOwnerSession", source)
            self.assertIn("isSameOriginRequest", source)
            self.assertIn("onRequestGet", source)

    def test_manifest_is_server_side_not_public_static_markup(self):
        manifest = self.read("functions/api/owner/manifest.js")
        html = self.read("public/index.html")
        self.assertIn("FOG VAULT", manifest)
        self.assertIn("JARVIS PRIME", manifest)
        self.assertNotIn("FOG VAULT", html)
        self.assertIn("/api/owner/manifest", html)

    def test_prime_button_is_created_only_after_owner_verification(self):
        html = self.read("public/index.html")
        self.assertIn("fetch(path", html)
        self.assertIn("/api/owner/status", html)
        self.assertIn("launch.hidden=false", html)
        self.assertIn("if(error.authFailure)", html)

    def test_invalid_cached_owner_role_is_demoted(self):
        html = self.read("public/index.html")
        self.assertIn("const updated={...p,role:'member',sessionToken:''}", html)

    def test_profile_update_rechecks_owner_session(self):
        html = self.read("public/index.html")
        self.assertIn("aether:profile-updated", html)

    def test_voice_commands_open_prime_and_its_modules(self):
        html = self.read("public/index.html")
        self.assertIn("window.aetherOpenPrimeConsole", html)
        self.assertIn("window.aetherOpenPrimeModule", html)
        self.assertIn("FogLabs", html)

    def test_google_chat_and_gmail_still_check_owner_session(self):
        for rel in ("functions/api/google-chat/send.js", "functions/api/gmail/send.js"):
            self.assertIn("verifyOwnerSession", self.read(rel))


    def test_owner_only_toolbar_buttons_are_hidden_by_default(self):
        html = self.read("public/index.html")
        for name in ("esp32Btn", "devBtn", "gmailBtn", "googleChatBtn"):
            self.assertRegex(html, rf'id="{name}"[^>]*data-prime-required="true" hidden')
        self.assertIn("document.querySelectorAll('[data-prime-required=\"true\"]')", html)

    def test_owner_only_voice_intents_require_server_verification(self):
        html = self.read("public/index.html")
        self.assertIn("await window.aetherEnsurePrimeAccess?.()", html)
        self.assertIn("Questa funzione è riservata al profilo proprietario verificato", html)

    def test_3d_viewer_checks_owner_session_before_loading_scene(self):
        viewer = self.read("viewer3d.html")
        self.assertIn("/viewer3d-auth.js", viewer)
        self.assertIn("owner-viewer-ready", viewer)
        self.assertIn("await window.__viewerOwnerReady", viewer)

    def test_manifest_marks_incomplete_modules_honestly(self):
        manifest = self.read("functions/api/owner/manifest.js")
        self.assertIn("status: 'planned'", manifest)
        self.assertIn("status: 'foundation'", manifest)
        self.assertIn("status: 'limited'", manifest)

if __name__ == "__main__":
    unittest.main()
