from pathlib import Path
import unittest
ROOT=Path(__file__).resolve().parents[1]
class MobileAIRegressionTests(unittest.TestCase):
    def test_local_voice_catalogue_has_post_route(self):
        source=(ROOT/"server.py").read_text(encoding="utf-8")
        self.assertIn("if parsed == \"/api/ai/tts-voices\":", source)
        self.assertIn("\"/api/ai/tts-voices\"}", source)
    def test_mobile_voice_picker_contains_full_prebuilt_voice_catalogue(self):
        html=(ROOT/"index.html").read_text(encoding="utf-8")
        ids=["Zephyr","Puck","Charon","Kore","Fenrir","Leda","Orus","Aoede","Callirrhoe","Autonoe","Enceladus","Iapetus","Umbriel","Algieba","Despina","Erinome","Algenib","Rasalgethi","Laomedeia","Achernar","Alnilam","Schedar","Gacrux","Pulcherrima","Achird","Zubenelgenubi","Vindemiatrix","Sadachbia","Sadaltager","Sulafat"]
        for voice in ids:self.assertIn("id:'"+voice+"'",html)
        self.assertIn("GEMINI NATURAL · VOCI MASCHILI E FEMMINILI",html)
        self.assertIn("current='gemini-tts::Orus'",html)
        self.assertIn("gender:'male'",html)
        self.assertIn("option.disabled=!geminiReady",html)
        self.assertIn("cachedGeminiTtsVoices=[...GEMINI_PREBUILT_VOICES]",html)
    def test_gemini_tts_uses_low_latency_conversational_model(self):
        for path in [ROOT/"server.py",ROOT/"functions/api/ai/tts.js"]:
            self.assertIn("gemini-3.8-flash-lite-tts",path.read_text(encoding="utf-8"))
    def test_tts_style_does_not_attempt_to_override_voice_identity(self):
        for path in [ROOT/"server.py",ROOT/"functions/api/ai/tts.js"]:
            text=path.read_text(encoding="utf-8")
            self.assertNotIn("masculine-sounding voice",text)
            self.assertNotIn("medium-low pitch",text)
    def test_gemini_chat_streaming_path_is_present(self):
        source=(ROOT/"functions/api/ai/chat.js").read_text(encoding="utf-8")
        self.assertIn("streamGenerateContent?alt=sse",source)
        self.assertIn("const thinkingLevel = ['LOW', 'MEDIUM', 'HIGH'].includes(requestedThinking) ? requestedThinking : 'MEDIUM';",source)
if __name__=="__main__":unittest.main()
