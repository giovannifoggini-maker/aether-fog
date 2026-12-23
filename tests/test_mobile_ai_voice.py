from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class MobileAIAndVoiceTests(unittest.TestCase):
    def test_cloud_ai_and_transcription_routes_exist(self):
        self.assertTrue((ROOT / "functions/api/ai/chat.js").is_file())
        self.assertTrue((ROOT / "functions/api/ai/transcribe.js").is_file())

    def test_mobile_ai_keys_persist_per_device_with_clear_security_notice(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn("aether.cloud.ai.profiles.v2", html)
        self.assertIn("localStorage.setItem(CLOUD_AI_PROFILES_KEY", html)
        self.assertIn("aether.cloud.ai.profiles.v2", html)
        self.assertIn("premi DIMENTICA CHIAVE", html)
        self.assertIn("/api/ai/chat", html)
        self.assertIn("cloudProviderCompletion", html)
        self.assertIn("const useStreaming=isHorde?!isLocalAetherNode():(options.stream===true&&!mobile)", html)
        self.assertIn("if(isHorde&&hordeAutoPoolEnabled())", html)
        self.assertIn("stream:useStreaming", html)
        self.assertIn("thinkingByFocus={rapid:'LOW',normal:'MEDIUM',focus:'HIGH',maximum:'HIGH'}", html)
        self.assertIn("non vengono sincronizzate tra PC e telefono", html)

    def test_mobile_push_to_talk_uses_media_recorder_fallback(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn("startMobileRecorderCapture", html)
        self.assertIn("new MediaRecorder", html)
        self.assertIn("/api/ai/transcribe", html)
        self.assertIn("mobileStopRequested", html)
        self.assertIn("stopMobileRecorderCapture", html)

    def test_voice_picker_refreshes_real_browser_voice_list(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn("voiceRefresh", html)
        self.assertIn("availableVoices(force?4200:1800)", html)
        self.assertIn("voiceschanged", html)
        self.assertIn("speechSynthesis.resume()", html)
        self.assertIn("fillVoiceOptions(browserVoices,cachedSapiVoices,cachedGeminiTtsVoices)", html)

    def test_mobile_gemini_transcription_and_tts_have_real_endpoints(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        transcribe = (ROOT / "functions/api/ai/transcribe.js").read_text(encoding="utf-8")
        tts = (ROOT / "functions/api/ai/tts.js").read_text(encoding="utf-8")
        voices = (ROOT / "functions/api/ai/tts-voices.js").read_text(encoding="utf-8")
        self.assertIn("'gemini'", html)
        self.assertIn("gemini-3.5-flash-lite:generateContent", transcribe)
        self.assertIn("gemini-3.8-flash-lite-tts", tts)
        self.assertIn("Charon", voices)
        self.assertIn("Orus", voices)
        self.assertIn("Gacrux", voices)

    def test_cloud_gemini_streams_text_as_sse(self):
        chat = (ROOT / "functions/api/ai/chat.js").read_text(encoding="utf-8")
        self.assertIn("streamGenerateContent?alt=sse", chat)
        self.assertIn("geminiSseResponse", chat)
        self.assertIn("const thinkingLevel = ['LOW', 'MEDIUM', 'HIGH'].includes(requestedThinking) ? requestedThinking : 'MEDIUM';", chat)

    def test_mobile_local_webgpu_is_disabled_explicitly(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn("function isMobileDevice()", html)
        self.assertIn("if(isMobileDevice()||!navigator.gpu)return null", html)
        self.assertIn("Le chiavi salvate sul PC non vengono trasferite al telefono", html)

    def test_research_is_not_triggered_for_every_question(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        section = html[html.index("function parseExplicitResearchCommand(message)"):html.index("async function fetchResearch(message)")]
        self.assertIn("avvia\\s+ricerca", section)
        self.assertIn("let researchModeArmed=false", html)
        self.assertNotIn("shouldResearchMessage", html)

    def test_jarvis_system_prompt_uses_vocative_and_formatting_rules(self):
        prompt = (ROOT / "functions/api/ai/prompts.js").read_text(encoding="utf-8")
        self.assertIn("vocativo «Signore,»", prompt)
        self.assertIn("STILE E FORMATTAZIONE", prompt)
        self.assertIn("Sei AETHER, l'assistente personale AI di FogLabs", prompt)
        self.assertIn("dì esclusivamente «Sono Aether, l'assistente AI di FogLabs»", prompt)
        self.assertNotIn('Sei JARVIS', prompt)

if __name__ == "__main__":
    unittest.main()
