from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
HTML = (ROOT / "index.html").read_text(encoding="utf-8")
README = (ROOT / "README.txt").read_text(encoding="utf-8")

class AIDownloadContractTests(unittest.TestCase):
    def test_default_model_is_small_multilingual_q4f32(self):
        self.assertIn("const LOCAL_AI_DEFAULT_MODEL='Llama-3.2-1B-Instruct-q4f32_1-MLC'", HTML)
        self.assertIn("Llama-3.2-3B-Instruct-q4f32_1-MLC", HTML)
        self.assertNotIn("Qwen2.5-", HTML)

    def test_webllm_version_is_pinned_and_has_cdn_fallback(self):
        self.assertIn("const WEBLLM_VERSION='0.2.86'", HTML)
        self.assertIn("https://esm.run/@mlc-ai/web-llm@${WEBLLM_VERSION}", HTML)
        self.assertIn("https://esm.sh/@mlc-ai/web-llm@${WEBLLM_VERSION}?bundle", HTML)

    def test_download_progress_and_catalog_are_checked(self):
        self.assertIn("DOWNLOAD IA · ", HTML)
        self.assertIn("prebuiltAppConfig?.model_list", HTML)
        self.assertIn("navigator.storage?.persist?.()", HTML)
        self.assertIn("SCARICA / CARICA IA LOCALE", HTML)

    def test_windows_10_requirements_are_not_overpromised(self):
        self.assertIn("Windows 10 (versione aggiornata) e Windows 11", HTML)
        self.assertIn("driver compatibili WebGPU", HTML)
        self.assertIn("Non è possibile garantire l'IA locale WebGPU su PC senza GPU compatibile", README)

    def test_model_loading_uses_explicit_engine_reload_and_recovery(self):
        self.assertIn('new module.MLCEngine(engineConfig)', HTML)
        self.assertIn('await engine.reload(modelId)', HTML)
        self.assertIn("typeof module.CreateMLCEngine==='function'", HTML)
        self.assertIn('async function createLocalAICompletion(engine,request)', HTML)
        self.assertIn('await engine.reload(modelId);', HTML)
        self.assertIn('const result=await createLocalAICompletion(engine,{', HTML)

if __name__ == "__main__":
    unittest.main()
