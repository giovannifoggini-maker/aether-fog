import json
import pathlib
import sys
import unittest
from unittest.mock import MagicMock, patch

ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import server

class AIHordeIntegrationTests(unittest.TestCase):
    def test_cloudflare_function_has_official_chat_front(self):
        source = (ROOT / "functions/api/ai/chat.js").read_text(encoding="utf-8")
        self.assertIn("aihorde: 'https://oai.aihorde.net/v1'", source)
        self.assertIn("X-Title", source)
        self.assertIn("Authorization: `Bearer ${apiKey}`", source)

    def test_frontend_has_dedicated_provider_and_registration_links(self):
        source = (ROOT / "public/index.html").read_text(encoding="utf-8")
        self.assertIn('option value="aihorde"', source)
        self.assertIn("AI HORDE · API GRATUITA", source)
        self.assertIn("https://aihorde.net/register", source)
        self.assertIn("https://oai.aihorde.net/v1/models", source)
        self.assertIn("Qwen/Qwen3.8-Flash-Next", source)

    def test_windows_backend_supports_aihorde(self):
        source = (ROOT / "server.py").read_text(encoding="utf-8")
        self.assertIn('"aihorde"', source)
        self.assertIn('base = "https://oai.aihorde.net/v1"', source)
        self.assertIn('headers["X-Title"] = "AETHER JARVIS"', source)

    def test_windows_backend_builds_bearer_chat_request(self):
        fake_response = MagicMock()
        fake_response.read.return_value = json.dumps({"choices": [{"message": {"content": "OK"}}]}).encode()
        fake_context = MagicMock()
        fake_context.__enter__.return_value = fake_response
        fake_context.__exit__.return_value = False
        with patch.object(server, "_ai_provider_meta", return_value={"provider": "aihorde", "model": "Qwen/Qwen3.8-Flash-Next"}), \
             patch.object(server, "_ai_provider_secret", return_value={"api_key": "test-key"}), \
             patch.object(server, "urlopen", return_value=fake_context) as mocked_urlopen:
            answer = server._ai_provider_request([{"role": "user", "content": "test"}], max_tokens=64, temperature=0.1)
        self.assertEqual(answer, "OK")
        request = mocked_urlopen.call_args.args[0]
        self.assertEqual(request.full_url, "https://oai.aihorde.net/v1/chat/completions")
        self.assertEqual(request.get_header("Authorization"), "Bearer test-key")
        self.assertEqual(request.get_header("X-title"), "AETHER JARVIS")
        self.assertEqual(mocked_urlopen.call_args.kwargs.get("timeout"), 300)

if __name__ == "__main__":
    unittest.main()
