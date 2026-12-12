import pathlib
import re
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]

class GoogleChatAnalysisReportTests(unittest.TestCase):
    def test_api_accepts_structured_reports_and_explicit_messages(self):
        source = (ROOT / "functions/api/google-chat/send.js").read_text(encoding="utf-8")
        self.assertIn("const report = data?.report", source)
        self.assertIn("data?.message", source)
        self.assertIn("kind = 'free_message'", source)
        self.assertIn("question", source)
        self.assertIn("answer", source)
        self.assertIn("cleanSources(report.sources)", source)
        self.assertIn("AETHER / JARVIS\\nFogLabs", source)

    def test_frontend_has_explicit_report_delivery_command(self):
        source = (ROOT / "public/index.html").read_text(encoding="utf-8")
        self.assertIn("isGoogleChatAnalysisSendCommand", source)
        self.assertIn("window.aetherSendAnalysisReport(lastAnalysisReport,{voiceInitiated:fromVoice})", source)
        self.assertIn("invia i risultati dell’analisi", source)
        self.assertIn("const askConfirmation=options.askConfirmation===true ? true : !voiceInitiated;", source)
        self.assertIn("AETHER / JARVIS", source)
        self.assertIn("googleChatReportPreview", source)
        self.assertNotIn('id="googleChatText"', source)

    def test_report_command_requires_analysis_and_google_chat(self):
        source = (ROOT / "public/index.html").read_text(encoding="utf-8")
        self.assertRegex(source, r"isGoogleChatAnalysisSendCommand\(message\)")
        self.assertIn("if(!lastAnalysisReport)", source)

if __name__ == "__main__":
    unittest.main()
