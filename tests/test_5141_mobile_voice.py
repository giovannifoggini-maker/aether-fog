from pathlib import Path
import unittest
ROOT=Path(__file__).resolve().parents[1]
class DeviceVoice5151Tests(unittest.TestCase):
    def test_device_voice_is_the_keyless_default(self):
        html=(ROOT/"index.html").read_text(encoding="utf-8")
        self.assertIn("VOCE SENZA CHIAVI",html)
        self.assertIn("speechSynthesis",html)
        self.assertIn("speakBrowser(clean,generation,complete)",html)
        self.assertIn("selectedVoice.startsWith('gemini-tts::')&&!hasGeminiTtsCredential()",html)
        self.assertIn("current=''",html)
    def test_cloud_gemini_catalogue_is_optional(self):
        html=(ROOT/"index.html").read_text(encoding="utf-8")
        self.assertIn("if(hasGeminiTtsCredential()&&Array.isArray(geminiVoices)",html)
        self.assertIn("cachedGeminiTtsVoices=[]",html)
        self.assertNotIn("option.disabled=!geminiReady",html)
    def test_system_voice_prefers_existing_natural_italian_when_available(self):
        html=(ROOT/"index.html").read_text(encoding="utf-8")
        self.assertIn("function chooseAetherVoice(voices,requestedOverride=null)",html)
        self.assertIn("const naturalMale=natural.filter(isLikelyMaleVoice)",html)
        self.assertIn("const maleItalian=allItalian.filter(isLikelyMaleVoice)",html)
    def test_mobile_audio_pacing_and_safe_wrapper(self):
        html=(ROOT/"index.html").read_text(encoding="utf-8")
        self.assertIn("async function speakInternal(text,after=true,onComplete=null)",html)
        self.assertIn("async function speak(text,after=true,onComplete=null)",html)
        self.assertIn("if(mobile)await new Promise(resolve=>setTimeout(resolve,90))",html)
    def test_gemini_tts_voice_api_remains_optional(self):
        for path in [ROOT/"server.py",ROOT/"functions/api/ai/tts.js",ROOT/"functions/api/ai/tts-voices.js"]:
            self.assertIn("gemini-3.8-flash-lite-tts",path.read_text(encoding="utf-8"))
    def test_mobile_input_limit_is_explained(self):
        html=(ROOT/"index.html").read_text(encoding="utf-8")
        self.assertIn("L’ascolto continuo con parola di attivazione non è garantito dai browser mobili",html)
        self.assertIn("TIENI PREMUTO PER PARLARE",html)
if __name__=="__main__":unittest.main()
