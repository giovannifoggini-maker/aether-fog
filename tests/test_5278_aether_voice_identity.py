from pathlib import Path
import json
import unittest

ROOT = Path(__file__).resolve().parents[1]

class AetherVoiceIdentity5278Tests(unittest.TestCase):
    def test_spoken_welcome_uses_aether_and_not_the_wake_word(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn("return speak('Aether online. Sistemi attivi. Pronto per i comandi vocali.',false);", html)
        self.assertNotIn("return speak('JARVIS online", html)
        self.assertIn("Dica «conferma» per procedere oppure «annulla»", html)
        self.assertIn("const line='Per avviare una ricerca, dica: avvia ricerca su", html)
        self.assertNotIn("Dica «Jarvis, conferma»", html)
        self.assertNotIn("dica: Jarvis, avvia ricerca", html)
        speech_normalizer = html.split("function normalizeSpeechText(text)", 1)[1].split("function splitSpeechChunks", 1)[0]
        self.assertIn(".replace(/\\bjarvis\\b/gi,'Aether')", speech_normalizer)

    def test_cloud_prompt_requires_aether_for_self_introduction(self):
        prompt = (ROOT / "functions/api/ai/prompts.js").read_text(encoding="utf-8")
        self.assertIn("Sei AETHER, l'assistente personale AI di FogLabs", prompt)
        self.assertIn("dì esclusivamente «Sono Aether, l'assistente AI di FogLabs»", prompt)
        self.assertIn("non pronunciarlo durante una presentazione o un saluto vocale", prompt)
        self.assertNotIn("Sei JARVIS", prompt)
        self.assertNotIn("Ricorda che sei JARVIS", prompt)

    def test_local_prompts_use_the_same_spoken_identity(self):
        import server
        self.assertIn("Sono Aether, l’assistente AI di FogLabs", server.SYSTEM_PROMPT)
        self.assertIn("Non usare né pronunciare Jarvis come tuo nome", server.SYSTEM_PROMPT)
        self.assertIn("Sono Aether, l’assistente AI di FogLabs", server.DEV_SYSTEM_PROMPT)

    def test_google_chat_companion_uses_aether_as_identity(self):
        worker = (ROOT / "workers/google-chat-consumer/src/index.js").read_text(encoding="utf-8")
        events = (ROOT / "functions/api/google-chat/events.js").read_text(encoding="utf-8")
        self.assertIn("Sei AETHER, assistente personale AI di FogLabs", worker)
        self.assertNotIn("Sei JARVIS", worker)
        self.assertIn("Ciao! Sono Aether di FogLabs.", events)

    def test_release_metadata_and_public_assets_are_synchronized(self):
        package = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
        manifest = json.loads((ROOT / "manifest.webmanifest").read_text(encoding="utf-8"))
        self.assertEqual(package["version"], "5.28.0")
        self.assertEqual(manifest["version"], "5.28.0")
        for name in ("index.html", "sw.js", "manifest.webmanifest"):
            self.assertEqual((ROOT / name).read_bytes(), (ROOT / "public" / name).read_bytes())

if __name__ == "__main__":
    unittest.main()
