import json
import os
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

import server


class ProviderSlotTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.meta = self.root / "ai-provider-config.json"
        self.legacy = self.root / "ai-provider-credentials.dpapi"
        self.credential_dir = self.root / "ai-provider-credentials"
        fake_os = SimpleNamespace(name="nt", chmod=os.chmod)

        def fake_dpapi(data, protect, entropy=b""):
            # Reversible test-only transform: ciphertext differs from the original.
            if protect:
                return bytes(value ^ 0xA7 for value in bytes(data))
            return bytes(value ^ 0xA7 for value in bytes(data))

        self.patches = [
            patch.object(server, "APP_DATA_DIR", self.root),
            patch.object(server, "AI_PROVIDER_CONFIG_FILE", self.meta),
            patch.object(server, "AI_PROVIDER_CREDENTIAL_FILE", self.legacy),
            patch.object(server, "AI_PROVIDER_CREDENTIAL_DIR", self.credential_dir),
            patch.object(server, "os", fake_os),
            patch.object(server, "_dpapi_transform", side_effect=fake_dpapi),
        ]
        for item in self.patches:
            item.start()

    def tearDown(self):
        for item in reversed(self.patches):
            item.stop()
        self.temp.cleanup()

    def test_provider_picker_has_blank_independent_api_fields(self):
        html = (Path(__file__).resolve().parents[1] / "index.html").read_text(encoding="utf-8")
        self.assertIn('<option value="openai">OPENAI API · GPT', html)
        self.assertIn('<option value="ollama_local">AGENTE IA LOCALE · OLLAMA · SENZA API KEY (WINDOWS)</option>', html)
        self.assertNotIn('<option value="gemini">GOOGLE GEMINI API</option>', html)
        self.assertIn('<option value="anthropic">ANTHROPIC · CLAUDE API</option>', html)
        self.assertIn('<option value="groq">GROQ API</option>', html)
        self.assertIn('<option value="deepseek">DEEPSEEK API</option>', html)
        self.assertIn('<option value="mistral">MISTRAL API</option>', html)
        self.assertIn('id="aiApiKey" type="password"', html)
        self.assertIn('id="aiModelId" type="text"', html)
        self.assertNotRegex(html, r'id="aiApiKey"[^>]*\bvalue=')
        self.assertNotRegex(html, r'id="aiModelId"[^>]*\bvalue=')


    def test_eight_independent_custom_api_slots_keep_name_endpoint_model_and_key(self):
        for index in range(1, 9):
            provider = f"custom_{index}"
            saved = server._save_ai_provider_profile({
                "provider": provider,
                "label": f"Provider {index}",
                "model": f"model-{index}",
                "api_key": f"secret-key-{index}",
                "base_url": f"https://api{index}.example.test/v1",
            })
            self.assertEqual(saved["provider"], provider)
            self.assertTrue(saved["slots"][provider]["has_key"])
            self.assertEqual(saved["slots"][provider]["label"], f"Provider {index}")
            self.assertEqual(saved["slots"][provider]["model"], f"model-{index}")
            self.assertEqual(saved["slots"][provider]["base_url"], f"https://api{index}.example.test/v1")
        public_payload = server._public_ai_provider_config()
        for index in range(1, 9):
            provider = f"custom_{index}"
            self.assertTrue(public_payload["slots"][provider]["has_key"])
            self.assertEqual(server._ai_provider_secret(provider)["api_key"], f"secret-key-{index}")
            self.assertTrue((self.credential_dir / f"{provider}.dpapi").is_file())
        encoded_public = json.dumps(public_payload)
        self.assertNotIn("secret-key-", encoded_public)

    def test_custom_api_slot_uses_its_own_endpoint_and_model(self):
        server._save_ai_provider_profile({
            "provider": "custom_3", "label": "Gateway Tre", "model": "model-three",
            "api_key": "custom-three-secret", "base_url": "https://gateway-three.example.test/v1",
        })
        seen = {}
        class FakeResponse:
            def __enter__(self): return self
            def __exit__(self, *args): return False
            def read(self, size=-1): return b'{"choices":[{"message":{"content":"Risposta slot tre"}}]}'
        def fake_urlopen(request, timeout=0):
            seen["url"] = request.full_url
            seen["body"] = json.loads(request.data.decode())
            return FakeResponse()
        with patch.object(server, "urlopen", side_effect=fake_urlopen):
            answer = server._ai_provider_request([{"role": "user", "content": "Ciao"}])
        self.assertEqual(answer, "Risposta slot tre")
        self.assertEqual(seen["url"], "https://gateway-three.example.test/v1/chat/completions")
        self.assertEqual(seen["body"]["model"], "model-three")

    def test_clear_one_custom_api_slot_preserves_the_other_custom_slots(self):
        for index in (1, 2):
            server._save_ai_provider_profile({
                "provider": f"custom_{index}", "label": f"Slot {index}",
                "model": f"model-{index}", "api_key": f"key-{index}",
                "base_url": f"https://custom{index}.example.test/v1",
            })
        result = server._clear_ai_provider_profile("custom_1")
        self.assertNotIn("custom_1", result["slots"])
        self.assertTrue(result["slots"]["custom_2"]["has_key"])
        self.assertFalse((self.credential_dir / "custom_1.dpapi").exists())
        self.assertTrue((self.credential_dir / "custom_2.dpapi").exists())

    def test_ui_exposes_eight_independent_custom_api_slots(self):
        html = (Path(__file__).resolve().parents[1] / "index.html").read_text(encoding="utf-8")
        for index in range(1, 9):
            self.assertIn(f'<option value="custom_{index}">', html)
        self.assertIn('id="aiCustomName"', html)
        self.assertIn('id="aiCustomBaseUrl"', html)
        self.assertIn('function isCustomApiSlot(provider)', html)

    def test_voice_selection_uses_existing_windows_or_browser_voices(self):
        html = (Path(__file__).resolve().parents[1] / "index.html").read_text(encoding="utf-8")
        self.assertIn('id="voiceName"', html)
        self.assertIn('id="voiceTest"', html)
        self.assertNotIn('it-IT-GiuseppeNeural', html)
        source = (Path(__file__).resolve().parents[1] / 'server.py').read_text(encoding='utf-8').lower()
        self.assertNotIn('edge_tts', source)

    def test_api_slots_keep_independent_encrypted_keys_and_models(self):
        openai = server._save_ai_provider_profile({
            "provider": "openai", "model": "gpt-test-model", "api_key": "sk-openai-private"
        })
        self.assertEqual(openai["provider"], "openai")
        self.assertTrue(openai["slots"]["openai"]["has_key"])

        gemini = server._save_ai_provider_profile({
            "provider": "gemini", "model": "gemini-test-model", "api_key": "AIza-gemini-private"
        })
        self.assertEqual(gemini["provider"], "gemini")
        self.assertTrue(gemini["slots"]["openai"]["has_key"])
        self.assertTrue(gemini["slots"]["gemini"]["has_key"])
        self.assertEqual(gemini["slots"]["openai"]["model"], "gpt-test-model")

        # Switching back with a blank key reuses only the key belonging to that provider.
        switched = server._save_ai_provider_profile({"provider": "openai", "model": "gpt-test-model", "api_key": ""})
        self.assertEqual(switched["provider"], "openai")
        self.assertTrue(switched["has_key"])
        self.assertEqual(server._ai_provider_secret("openai")["api_key"], "sk-openai-private")
        self.assertEqual(server._ai_provider_secret("gemini")["api_key"], "AIza-gemini-private")

    def test_public_provider_config_never_returns_api_keys(self):
        server._save_ai_provider_profile({"provider": "openai", "model": "gpt-test-model", "api_key": "sk-secret-never-return"})
        public_payload = server._public_ai_provider_config()
        encoded = json.dumps(public_payload)
        self.assertNotIn("sk-secret-never-return", encoded)
        self.assertNotIn("api_key", public_payload)
        metadata = self.meta.read_text(encoding="utf-8")
        self.assertNotIn("sk-secret-never-return", metadata)
        encrypted = (self.credential_dir / "openai.dpapi").read_bytes()
        self.assertNotIn(b"sk-secret-never-return", encrypted)

    def test_clear_one_provider_preserves_other_saved_slots(self):
        server._save_ai_provider_profile({"provider": "openai", "model": "gpt-test-model", "api_key": "sk-openai-private"})
        server._save_ai_provider_profile({"provider": "gemini", "model": "gemini-test-model", "api_key": "AIza-gemini-private"})
        result = server._clear_ai_provider_profile("gemini")
        # Gemini was active, so its removal returns to local Qwen; OpenAI remains saved.
        self.assertEqual(result["provider"], "local_qwen")
        self.assertTrue(result["slots"]["openai"]["has_key"])
        self.assertNotIn("gemini", result["slots"])
        self.assertFalse((self.credential_dir / "gemini.dpapi").exists())

    def test_selecting_local_qwen_keeps_cloud_slots_saved(self):
        server._save_ai_provider_profile({"provider": "openai", "model": "gpt-test-model", "api_key": "sk-openai-private"})
        local = server._save_ai_provider_profile({"provider": "local_qwen"})
        self.assertEqual(local["provider"], "local_qwen")
        self.assertTrue(local["slots"]["openai"]["has_key"])

    def test_custom_provider_requires_a_valid_base_url(self):
        with self.assertRaisesRegex(ValueError, "Base URL"):
            server._save_ai_provider_profile({
                "provider": "custom", "model": "custom-model", "api_key": "custom-secret", "base_url": "javascript:alert(1)"
            })

    def test_openai_request_uses_saved_slot_and_parses_reply(self):
        server._save_ai_provider_profile({"provider": "openai", "model": "gpt-test-model", "api_key": "sk-openai-private"})
        captured = {}

        class FakeResponse:
            def __enter__(self): return self
            def __exit__(self, *args): return False
            def read(self, size=-1):
                return json.dumps({"choices": [{"message": {"content": "Risposta verificata"}}]}).encode()

        def fake_urlopen(request, timeout=0):
            captured["url"] = request.full_url
            captured["headers"] = dict(request.header_items())
            captured["body"] = json.loads(request.data.decode())
            return FakeResponse()

        with patch.object(server, "urlopen", side_effect=fake_urlopen):
            answer = server._ai_provider_request([{"role": "user", "content": "Ciao"}])
        self.assertEqual(answer, "Risposta verificata")
        self.assertEqual(captured["url"], "https://api.openai.com/v1/chat/completions")
        self.assertEqual(captured["body"]["model"], "gpt-test-model")
        self.assertIn("Authorization", captured["headers"])

    def test_gemini_request_uses_its_own_slot_and_output_text(self):
        server._save_ai_provider_profile({"provider": "openai", "model": "gpt-test-model", "api_key": "sk-openai-private"})
        server._save_ai_provider_profile({"provider": "gemini", "model": "gemini-test-model", "api_key": "AIza-gemini-private"})
        captured = {}

        class FakeResponse:
            def __enter__(self): return self
            def __exit__(self, *args): return False
            def read(self, size=-1): return b'{"output_text":"Risposta Gemini"}'

        def fake_urlopen(request, timeout=0):
            captured["url"] = request.full_url
            captured["headers"] = dict(request.header_items())
            captured["body"] = json.loads(request.data.decode())
            return FakeResponse()

        with patch.object(server, "urlopen", side_effect=fake_urlopen):
            answer = server._ai_provider_request([{"role": "user", "content": "Ciao"}])
        self.assertEqual(answer, "Risposta Gemini")
        self.assertIn("/v1beta/interactions", captured["url"])
        self.assertEqual(captured["body"]["model"], "gemini-test-model")
        self.assertIn("X-goog-api-key", captured["headers"])
        self.assertTrue(server._public_ai_provider_config()["slots"]["openai"]["has_key"])

    def test_gemini_interactions_rest_model_output_steps_are_parsed(self):
        server._save_ai_provider_profile({"provider": "gemini", "model": "gemini-rest-model", "api_key": "AIza-gemini-private"})
        class FakeResponse:
            def __enter__(self): return self
            def __exit__(self, *args): return False
            def read(self, size=-1):
                return json.dumps({"steps": [{"type": "thought", "content": [{"type": "text", "text": "hidden reasoning"}]}, {"type": "model_output", "content": [{"type": "text", "text": "Risposta dal formato REST Gemini"}]}]}).encode()
        with patch.object(server, "urlopen", return_value=FakeResponse()):
            answer = server._ai_provider_request([{"role": "user", "content": "Ciao"}])
        self.assertEqual(answer, "Risposta dal formato REST Gemini")
        self.assertNotIn("hidden reasoning", answer)

    def test_openai_compatible_slots_have_distinct_endpoints_and_parse_replies(self):
        endpoints = {
            "groq": "https://api.groq.com/openai/v1/chat/completions",
            "deepseek": "https://api.deepseek.com/chat/completions",
            "mistral": "https://api.mistral.ai/v1/chat/completions",
            "custom": "https://example.test/v1/chat/completions",
        }
        class FakeResponse:
            def __enter__(self): return self
            def __exit__(self, *args): return False
            def read(self, size=-1): return b'{"choices":[{"message":{"content":"Risposta compatibile"}}]}'
        for provider, expected_url in endpoints.items():
            with self.subTest(provider=provider):
                values = {"provider": provider, "model": provider + "-model", "api_key": provider + "-secret"}
                if provider == "custom":
                    values["base_url"] = "https://example.test/v1"
                server._save_ai_provider_profile(values)
                seen = {}
                def fake_urlopen(request, timeout=0):
                    seen["url"] = request.full_url
                    seen["body"] = json.loads(request.data.decode())
                    return FakeResponse()
                with patch.object(server, "urlopen", side_effect=fake_urlopen):
                    answer = server._ai_provider_request([{"role": "user", "content": "Ciao"}])
                self.assertEqual(answer, "Risposta compatibile")
                self.assertEqual(seen["url"], expected_url)
                self.assertEqual(seen["body"]["model"], values["model"])

    def test_anthropic_slot_uses_messages_api(self):
        server._save_ai_provider_profile({"provider": "anthropic", "model": "claude-test-model", "api_key": "anthropic-secret"})
        seen = {}
        class FakeResponse:
            def __enter__(self): return self
            def __exit__(self, *args): return False
            def read(self, size=-1): return b'{"content":[{"type":"text","text":"Risposta Claude"}]}'
        def fake_urlopen(request, timeout=0):
            seen["url"] = request.full_url
            seen["headers"] = dict(request.header_items())
            return FakeResponse()
        with patch.object(server, "urlopen", side_effect=fake_urlopen):
            answer = server._ai_provider_request([{"role": "user", "content": "Ciao"}])
        self.assertEqual(answer, "Risposta Claude")
        self.assertEqual(seen["url"], "https://api.anthropic.com/v1/messages")
        self.assertIn("Authorization", seen["headers"])
        self.assertEqual(seen["headers"]["Authorization"], "Bearer anthropic-secret")
        self.assertEqual(seen["headers"]["Anthropic-version"], "2026-10-21")


if __name__ == "__main__":
    unittest.main()
