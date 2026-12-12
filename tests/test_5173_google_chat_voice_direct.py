import pathlib
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]

class GoogleChatVoiceDirectTests(unittest.TestCase):
    def test_explicit_voice_send_does_not_require_second_confirmation(self):
        for rel in ("index.html", "public/index.html"):
            source = (ROOT / rel).read_text(encoding="utf-8")
            self.assertIn("window.aetherSendAnalysisReport(lastAnalysisReport,{voiceInitiated:fromVoice})", source)
            self.assertIn("const askConfirmation=options.askConfirmation===true ? true : !voiceInitiated;", source)
            self.assertIn("Le richieste vocali esplicite vengono inviate direttamente senza click; i comandi digitati chiedono conferma.", source)

    def test_manual_send_keeps_visual_confirmation(self):
        source = (ROOT / "public/index.html").read_text(encoding="utf-8")
        self.assertIn("sendReport(latestReport,{askConfirmation:true,voiceInitiated:false})", source)

    def test_report_signature_is_appended_server_side(self):
        source = (ROOT / "functions/api/google-chat/send.js").read_text(encoding="utf-8")
        self.assertIn("const signature = '\\n\\n—\\nAETHER / JARVIS\\nFogLabs';", source)
        self.assertIn("outgoing += signature;", source)

if __name__ == "__main__":
    unittest.main()
