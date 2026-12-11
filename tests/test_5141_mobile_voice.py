from pathlib import Path
import unittest
ROOT=Path(__file__).resolve().parents[1]
class MobileVoice5141Tests(unittest.TestCase):
    def test_all_thirty_gemini_voices_visible_without_key_but_disabled(self):
        html=(ROOT/"index.html").read_text(encoding="utf-8")
        self.assertIn("cachedGeminiTtsVoices=[...GEMINI_PREBUILT_VOICES]",html)
        self.assertIn("option.disabled=!geminiReady",html)
        self.assertIn("Le 30 voci Gemini Natural sono visibili",html)
    def test_default_is_actual_male_orus_preset(self):
        html=(ROOT/"index.html").read_text(encoding="utf-8")
        self.assertIn("id:'Orus',display_name:'ORUS · JARVIS · MASCHILE FERMO'",html)
        self.assertIn("current='gemini-tts::Orus'",html)
    def test_existing_users_migrate_once_to_the_jarvis_male_voice(self):
        html=(ROOT/"index.html").read_text(encoding="utf-8")
        self.assertIn("VOICE_SELECTION_MIGRATION_KEY='aether.voice.selection.v5141'",html)
        self.assertIn("current='gemini-tts::Orus'",html)
        self.assertIn("localStorage.setItem(VOICE_SELECTION_MIGRATION_KEY,'1')",html)
    def test_mobile_uses_faster_gemini_tts_model(self):
        for path in [ROOT/"server.py",ROOT/"functions/api/ai/tts.js",ROOT/"functions/api/ai/tts-voices.js"]:
            self.assertIn("gemini-3.8-flash-lite-tts",path.read_text(encoding="utf-8"))
    def test_male_and_female_voice_style_is_not_mixed(self):
        js=(ROOT/"functions/api/ai/tts.js").read_text(encoding="utf-8")
        self.assertIn("MASCULINE_PREBUILT.has(voice)",js)
        self.assertIn("Natural mature masculine voice",js)
        self.assertIn("Natural, calm and precise conversational delivery",js)
    def test_mobile_input_limit_is_explained(self):
        html=(ROOT/"index.html").read_text(encoding="utf-8")
        self.assertIn("L’ascolto continuo con parola di attivazione non è garantito dai browser mobili",html)
        self.assertIn("TIENI PREMUTO PER PARLARE",html)
if __name__=="__main__":unittest.main()
