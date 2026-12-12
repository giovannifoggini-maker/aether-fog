from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class GoogleChatDirectMessageTests(unittest.TestCase):
    def test_voice_commands_parse_free_message_to_google_chat(self):
        html = (ROOT / "public/index.html").read_text(encoding="utf-8")
        self.assertIn("function parseGoogleChatDirectMessage(message)", html)
        self.assertIn("parseGoogleChatDirectMessage(message)", html)
        self.assertIn("window.aetherSendGoogleChatMessage(directChatMessage,{voiceInitiated:fromVoice})", html)
        self.assertIn("Jarvis, invia ciao a Google Chat", html)

    def test_backend_accepts_owner_authenticated_free_message_and_signature(self):
        source = (ROOT / "functions/api/google-chat/send.js").read_text(encoding="utf-8")
        self.assertIn("verifyOwnerSession", source)
        self.assertIn("data?.message", source)
        self.assertIn("kind = 'free_message'", source)
        self.assertIn("const signature = '\\n\\n—\\nAETHER / JARVIS\\nFogLabs';", source)
        self.assertIn("return json({ ok: true, sent: true, kind", source)

    def test_analysis_report_and_free_message_are_distinct(self):
        source = (ROOT / "functions/api/google-chat/send.js").read_text(encoding="utf-8")
        self.assertIn("kind = 'analysis_report'", source)
        self.assertIn("kind = 'free_message'", source)
        self.assertIn("cleanSources(report.sources)", source)

if __name__ == "__main__":
    unittest.main()
