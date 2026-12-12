from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]
HTML = (ROOT / "index.html").read_text(encoding="utf-8")

class WebGPUManualActivation5175Tests(unittest.TestCase):
    def test_microphone_activation_does_not_preload_webgpu(self):
        self.assertNotIn("AETHER prewarm", HTML)
        self.assertNotIn("localModelAvailable)void loadLocalAI", HTML)
        self.assertIn("WebGPU resta spento finché non lo avvii esplicitamente", HTML)

    def test_webgpu_load_requires_explicit_user_initiated_flag(self):
        self.assertIn("async function loadLocalAI({userInitiated=false}={})", HTML)
        self.assertIn("if(!localAIEngine&&!userInitiated)", HTML)
        self.assertIn("loadLocalAI({userInitiated:true})", HTML)

    def test_chat_completion_never_downloads_webgpu_automatically(self):
        self.assertIn("const engine=localAIEngine;", HTML)
        self.assertIn("nessun modello viene scaricato automaticamente durante la conversazione o la ricerca", HTML)
        self.assertNotIn("const engine=await loadLocalAI();", HTML)

    def test_test_connection_does_not_start_model_download(self):
        self.assertIn("Il test non avvia download", HTML)
        self.assertIn("const engine=localAIEngine;", HTML)

    def test_engine_lost_does_not_trigger_silent_model_reload(self):
        self.assertIn("Non lo riavvio durante la conversazione", HTML)
        self.assertNotIn("await engine.reload(modelId);\n      localAIEngine=engine", HTML)

    def test_explicit_research_keeps_results_even_when_local_engine_is_off(self):
        self.assertIn("if(researchResults.length)renderResearchSources(researchResults);", HTML)
        self.assertIn("La ricerca web è terminata, ma il modello locale WebGPU è spento", HTML)

    def test_only_manual_button_starts_browser_webgpu_download(self):
        calls = re.findall(r"loadLocalAI\(([^)]*)\)", HTML)
        calls = [x.strip() for x in calls if not x.strip().startswith("{userInitiated=")]
        self.assertEqual(calls, ["{userInitiated:true}"])

if __name__ == "__main__":
    unittest.main()
