import importlib.util
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INDEX = (ROOT / 'index.html').read_text(encoding='utf-8')
PUBLIC_INDEX = (ROOT / 'public/index.html').read_text(encoding='utf-8')
WORKSPACE = (ROOT / 'prime-workspace.js').read_text(encoding='utf-8')
PUBLIC_WORKSPACE = (ROOT / 'public/prime-workspace.js').read_text(encoding='utf-8')
SERVER = (ROOT / 'server.py').read_text(encoding='utf-8')
VISION = (ROOT / 'functions/api/ai/vision.js').read_text(encoding='utf-8')
VISION_MODELS = (ROOT / 'functions/api/ai/vision-models.js').read_text(encoding='utf-8')


_spec = importlib.util.spec_from_file_location('morsechat_bridge_tested', ROOT / 'morsechat_bridge.py')
_morsechat = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_morsechat)


class InteractivePrime5250Tests(unittest.TestCase):
    def test_release_assets_are_synchronized(self):
        self.assertEqual(INDEX, PUBLIC_INDEX)
        self.assertEqual(WORKSPACE, PUBLIC_WORKSPACE)
        self.assertEqual((ROOT / '_headers').read_bytes(), (ROOT / 'public/_headers').read_bytes())
        self.assertIn('display-capture=(self)', (ROOT / 'public/_headers').read_text(encoding='utf-8'))

    def test_voice_barge_in_control_is_wired(self):
        self.assertIn('id="bargeInBtn"', INDEX)
        self.assertIn("$('bargeInBtn').addEventListener('click',manualSpeechBargeIn)", INDEX)
        self.assertIn('function manualSpeechBargeIn()', INDEX)
        self.assertIn("state==='SPEAKING'&&pausedForReply", INDEX)

    def test_prime_writer_uses_the_selected_existing_ai_slot(self):
        self.assertIn("'writer-bot': ['FOG WRITER BOT'", WORKSPACE)
        self.assertIn('async function renderWriterBot(body)', WORKSPACE)
        self.assertIn('await askPrimeAI(system, prompt)', WORKSPACE)
        self.assertIn("const AI_PROFILES_KEY = 'aether.cloud.ai.profiles.v2'", WORKSPACE)
        self.assertNotIn('JARVIS_CHAT_AI_API_KEY', WORKSPACE)

    def test_morsechat_bridge_is_local_and_user_confirmed(self):
        self.assertIn("'morsechat': ['FOG MORSECHAT BRIDGE'", WORKSPACE)
        self.assertIn("fetch('/api/morsechat/send'", WORKSPACE)
        self.assertIn('confirmed:true', WORKSPACE)
        self.assertIn('getDisplayMedia({ video:true, audio:true })', WORKSPACE)
        self.assertIn('if parsed in {"/api/morsechat/send", "/api/morsechat/stop"}', SERVER)
        bridge = (ROOT / 'morsechat_bridge.py').read_text(encoding='utf-8')
        self.assertIn('if not confirmed:', bridge)
        self.assertIn('if os.name != "nt":', bridge)
        self.assertIn('Open exactly one dedicated MorseChat window', bridge)
        self.assertTrue((ROOT / 'FOGSIGNAL-MORSECHAT-LICENSE.txt').exists())

    def test_camera_ai_is_explicit_and_uses_dynamic_aihorde_vision_models(self):
        self.assertIn('id="visionAnalyzeAI"', INDEX)
        self.assertIn('ANALIZZA CON IA', INDEX)
        self.assertIn("fetch('/api/ai/vision-models'", INDEX)
        self.assertIn("fetch('/api/ai/vision'", INDEX)
        self.assertIn("profiles.aihorde", INDEX)
        self.assertIn("input_modalities.includes('image')", VISION_MODELS)
        self.assertIn("'https://oai.aihorde.net/v1/chat/completions'", VISION)
        self.assertIn('TimeoutIP', VISION)
        self.assertIn('non ripeterà automaticamente la richiesta', VISION)

    def test_camera_upload_requires_same_origin_and_caps_image_size(self):
        self.assertIn("request.headers.get('Origin')", VISION)
        self.assertIn('MAX_IMAGE_BYTES = 5 * 1024 * 1024', VISION)
        self.assertIn('MAX_BODY = 720_000', VISION)

    def test_windows_desktop_server_exposes_morse_and_camera_routes(self):
        self.assertIn('if parsed.path == "/api/ai/vision-models":', SERVER)
        self.assertIn('if parsed == "/api/ai/vision":', SERVER)
        self.assertIn('if parsed in {"/api/morsechat/send", "/api/morsechat/stop"}:', SERVER)
        for path in ['/prime-workspace.js', '/prime-professional-tools.js', '/decoder-core.js', '/morse-worklet.js']:
            self.assertIn(path, SERVER)

    def test_morsechat_bridge_validates_text_and_requires_confirmation(self):
        self.assertEqual(_morsechat.normalize_morse_message('Città 123'), 'CITTA 123')
        self.assertEqual(_morsechat.morse_words_for_message('SOS'), [['...', '---', '...']])
        with self.assertRaises(ValueError):
            _morsechat.normalize_morse_message('A' * 161)
        self.assertEqual(_morsechat.transmit_morsechat_message('SOS', 12, False)['code'], 'confirmation_required')
        if __import__('os').name != 'nt':
            self.assertEqual(_morsechat.transmit_morsechat_message('SOS', 12, True)['code'], 'windows_only')


if __name__ == '__main__':
    unittest.main()
