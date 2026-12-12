from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
HTML = (ROOT / "index.html").read_text(encoding="utf-8")

class VoiceFirst5171Tests(unittest.TestCase):
    def test_one_second_silence_is_the_auto_send_threshold(self):
        self.assertIn("const VOICE_END_SILENCE_MS = 1000;", HTML)
        self.assertIn("},VOICE_END_SILENCE_MS);", HTML)
        self.assertNotIn("Pausa di 3 secondi rilevata", HTML)

    def test_main_module_navigation_controls_are_always_visible(self):
        self.assertIn('<nav class="manual-nav-toolbar" id="manualNav"', HTML)
        self.assertNotIn('<details class="manual-nav-toolbar" id="manualNav"', HTML)
        for item in ("linksBtn", "radioBtn", "contactsBtn", "mediaBtn", "cameraBtn", "translateBtn", "toolsBtn", "esp32Btn", "devBtn", "gmailBtn", "googleChatBtn"):
            self.assertIn(f'id="{item}"', HTML)

    def test_chat_text_is_only_a_manual_fallback(self):
        self.assertIn('id="manualTextEntry"', HTML)
        self.assertIn("INPUT TESTUALE DI RISERVA", HTML)

    def test_explicit_voice_google_chat_send_runs_without_second_confirmation(self):
        self.assertIn("window.aetherRequestVoiceConfirmation", HTML)  # remains available for other protected actions
        self.assertIn("const askConfirmation=options.askConfirmation===true ? true : !voiceInitiated;", HTML)
        self.assertIn("window.aetherSendAnalysisReport(lastAnalysisReport,{voiceInitiated:fromVoice})", HTML)

    def test_manual_safety_controls_remain_available(self):
        self.assertIn('id="activateBtn"', HTML)
        self.assertIn('id="stopBtn"', HTML)
        self.assertIn('id="settingsBtn"', HTML)
        self.assertIn('id="profileBadge"', HTML)

    def test_voice_settings_accept_spoken_changes(self):
        self.assertIn("volume\\s+(?:della\\s+)?(?:voce|risposta)", HTML)
        self.assertIn("Profilo vocale", HTML)
        self.assertIn("dispatchEvent(new Event('input'))", HTML)
        self.assertIn("voicePreset", HTML)

if __name__ == "__main__":
    unittest.main()
