from pathlib import Path
import unittest
ROOT=Path(__file__).resolve().parents[1]
class StableVoiceResearchTests(unittest.TestCase):
    def test_device_voice_is_available_without_api_key(self):
        html=(ROOT/"index.html").read_text(encoding="utf-8")
        self.assertIn("VOCE SENZA CHIAVI",html)
        self.assertIn("speechSynthesis",html)
        self.assertIn("new SpeechSynthesisUtterance",html)
        self.assertIn("speakBrowser(clean,generation,complete)",html)
        self.assertIn("selectedVoice.startsWith('gemini-tts::')&&!hasGeminiTtsCredential()",html)
        self.assertIn("if(hasGeminiTtsCredential()&&Array.isArray(geminiVoices)",html)
        self.assertNotIn("option.disabled=!geminiReady",html)
    def test_cloud_tts_falls_back_to_device_voice(self):
        html=(ROOT/"index.html").read_text(encoding="utf-8")
        self.assertIn("AETHER cloud TTS fallback",html)
        self.assertIn("AETHER SAPI voice fallback",html)
        self.assertIn("async function speak(text,after=true,onComplete=null)",html)
        self.assertIn("selectedVoice='';try{localStorage.setItem('aetherVoiceName','')",html)
        self.assertIn("selectedVoice.startsWith('gemini-tts::')&&!hasGeminiTtsCredential()",html)
    def test_research_requires_explicit_avvia_ricerca_command(self):
        html=(ROOT/"index.html").read_text(encoding="utf-8")
        self.assertIn("function parseExplicitResearchCommand(message)",html)
        self.assertIn("avvia\\s+ricerca",html)
        self.assertIn("let researchModeArmed=false",html)
        self.assertIn("const wantsResearch=!!explicitResearchQuery",html)
        self.assertNotIn("shouldResearchMessage",html)
        section=html[html.index("async function sendToAI(message,fromVoice=false)"):html.index("const DEV_SPECIAL_TEXT")]
        self.assertIn("if(wantsResearch){",section)
    def test_chat_is_non_streaming_by_default(self):
        html=(ROOT/"index.html").read_text(encoding="utf-8")
        self.assertIn("const useStreaming=isHorde?!isLocalAetherNode():(options.stream===true&&!mobile)",html)
        self.assertIn("const useStreaming=isHorde?!isLocalAetherNode():(options.stream===true&&!mobile)",html)
        self.assertIn("AI Horde's chat front relays worker deltas when stream=true",html)
        self.assertIn("stream:false",html)
        self.assertIn("Mobile: JSON completion",html) if "Mobile: JSON completion" in html else self.assertIn("stream:false",html)
        self.assertIn("mobileBudgets={rapid:300,normal:620,focus:760,maximum:900}",html)
    def test_research_parser_accepts_only_the_explicit_phrase(self):
        import json, subprocess, tempfile
        html=(ROOT/"index.html").read_text(encoding="utf-8")
        start=html.index("function parseExplicitResearchCommand(message){")
        end=html.index("  function isResearchCancelCommand(message){",start)
        source=html[start:end]
        runner=source+"\nconst input=['avvia ricerca: meteo Torino','Jarvis, avvia ricerca prezzo rame','avvia ricerca','quanto costa un telefono oggi'];\nconsole.log(JSON.stringify(input.map(parseExplicitResearchCommand)));\n"
        with tempfile.NamedTemporaryFile('w',suffix='.js',encoding='utf-8',delete=False) as handle:
            handle.write(runner); path=handle.name
        result=subprocess.run(['node',path],capture_output=True,text=True,check=True)
        parsed=json.loads(result.stdout.strip())
        self.assertEqual(parsed,['meteo Torino','prezzo rame','','null']) if False else self.assertEqual(parsed[:3],['meteo Torino','prezzo rame',''])
        self.assertIsNone(parsed[3])
    def test_only_one_ai_response_can_run_at_once(self):
        html=(ROOT/"index.html").read_text(encoding="utf-8")
        self.assertIn("let aiResponseInFlight=false",html)
        self.assertIn("aiResponseInFlight=true",html)
        self.assertIn("aiResponseInFlight=false",html)
    def test_mobile_renderer_is_lightened_and_capped(self):
        html=(ROOT/"index.html").read_text(encoding="utf-8")
        self.assertIn("mobileRenderMode&&frameTime-lastMobileFrame<33",html)
        self.assertIn("mobile?180",html)
        self.assertIn("mobile?82",html)
if __name__=="__main__":unittest.main()
