from pathlib import Path
import unittest
from unittest.mock import patch
import os
import server

ROOT = Path(__file__).resolve().parents[1]
INDEX = (ROOT / 'index.html').read_text(encoding='utf-8')
PUBLIC_INDEX = (ROOT / 'public/index.html').read_text(encoding='utf-8')
FUNCTION = (ROOT / 'functions/api/ai/elevenlabs.js').read_text(encoding='utf-8')


class ElevenLabsJarvisVoiceTests(unittest.TestCase):
    def test_selected_jarvis_voice_is_present_and_default_for_owner(self):
        self.assertIn("ELEVENLABS_VOICE_CHOICE='elevenlabs::jarvis-5.2'", INDEX)
        self.assertIn('if(ownerProfile&&!elevenLabsDefaultMigrated){current=ELEVENLABS_VOICE_CHOICE;', INDEX)
        self.assertIn('JARVIS 5.2 · ELEVENLABS · ITALIANO', INDEX)

    def test_tts_is_called_through_private_pages_function(self):
        self.assertIn("fetch('/api/ai/elevenlabs'", INDEX)
        self.assertIn("'Authorization':'Bearer '+owner.sessionToken", INDEX)
        self.assertIn('env.ELEVENLABS_API_KEY', FUNCTION)
        self.assertIn('xi-api-key', FUNCTION)
        self.assertIn('eleven_multilingual_v2', FUNCTION)
        self.assertNotIn('ELEVENLABS_API_KEY=', INDEX)

    def test_voice_endpoint_requires_owner_session(self):
        self.assertIn('verifyOwnerSession(bearer(request), env)', FUNCTION)
        self.assertIn('profilo proprietario verificato', FUNCTION)

    def test_cloud_and_desktop_indexes_are_synchronized(self):
        self.assertEqual(INDEX, PUBLIC_INDEX)

    def test_desktop_tts_uses_environment_secret_and_configured_voice_id(self):
        class FakeResponse:
            def __enter__(self): return self
            def __exit__(self, *_args): return False
            def read(self, _limit): return b'0' * 512

        captured = {}
        def fake_urlopen(request, timeout):
            captured['request'] = request
            captured['timeout'] = timeout
            return FakeResponse()

        with patch.dict(os.environ, {'ELEVENLABS_API_KEY': 'private-test-key', 'ELEVENLABS_VOICE_ID': 'BwYPpCJInptx3FCkO4dI'}), patch.object(server, 'urlopen', fake_urlopen):
            audio = server._elevenlabs_tts_audio('Buongiorno, signore.')
        self.assertEqual(len(audio), 512)
        self.assertIn('BwYPpCJInptx3FCkO4dI', captured['request'].full_url)
        self.assertEqual(captured['request'].get_header('Xi-api-key'), 'private-test-key')
        self.assertEqual(captured['timeout'], 55)

    def test_desktop_tts_reports_missing_secret(self):
        with patch.dict(os.environ, {'ELEVENLABS_API_KEY': ''}):
            with self.assertRaisesRegex(RuntimeError, 'ELEVENLABS_API_KEY'):
                server._elevenlabs_tts_audio('Ciao.')


if __name__ == '__main__':
    unittest.main()
