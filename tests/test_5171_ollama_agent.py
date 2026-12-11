from pathlib import Path
import unittest
from unittest.mock import patch
import server

ROOT = Path(__file__).resolve().parents[1]
HTML = (ROOT / 'public' / 'index.html').read_text(encoding='utf-8')


class OllamaAgent5171Tests(unittest.TestCase):
    def test_only_supported_qwen_models_are_allowed(self):
        self.assertEqual(server.OLLAMA_MODELS_ALLOWED, {'qwen3:4b', 'qwen3:1.7b'})

    def test_local_agent_settings_and_manual_buttons_exist(self):
        for element_id in ('ollamaCheck', 'ollamaInstallGuide', 'ollamaPull', 'ollamaActivate', 'ollamaModel', 'ollamaStatus', 'ollamaProgressBar'):
            self.assertIn(f'id="{element_id}"', HTML)
        for button_id in ('linksBtn', 'radioBtn', 'contactsBtn', 'mediaBtn', 'cameraBtn', 'translateBtn', 'toolsBtn', 'esp32Btn', 'devBtn', 'gmailBtn', 'googleChatBtn'):
            self.assertIn(f'id="{button_id}"', HTML)

    def test_agent_controls_have_real_event_handlers(self):
        for button_id in ('ollamaCheck', 'ollamaInstallGuide', 'ollamaPull', 'ollamaActivate'):
            self.assertIn(f"$('{'%s' % button_id}').addEventListener('click'", HTML)
        for button_id in ('linksBtn', 'radioBtn', 'contactsBtn', 'mediaBtn', 'cameraBtn', 'translateBtn', 'toolsBtn', 'esp32Btn', 'devBtn', 'gmailBtn', 'googleChatBtn'):
            pattern = f"$('{'%s' % button_id}')"
            self.assertTrue(pattern + ".addEventListener('click'" in HTML or pattern + "?.addEventListener('click'" in HTML)

    def test_installer_script_uses_safe_executable_path_fallback(self):
        installer = (ROOT / 'INSTALLA-AGENTE-IA.ps1').read_text(encoding='utf-8')
        self.assertIn('$ollama.Source', installer)
        self.assertIn('$ollama.FullName', installer)
        self.assertIn('Start-Process -FilePath $ollamaPath', installer)

    def test_chat_uses_local_ollama_without_api_key(self):
        with patch.object(server, '_ollama_ensure_service'), patch.object(server, '_ollama_http', return_value={'message': {'content': 'Risposta locale'}}) as request:
            result = server._ollama_chat([{'role': 'user', 'content': 'Ciao'}], 'qwen3:4b')
        self.assertEqual(result, 'Risposta locale')
        args = request.call_args.args
        self.assertEqual(args[0], '/api/chat')
        self.assertEqual(args[1]['model'], 'qwen3:4b')
        self.assertFalse(args[1]['stream'])

    def test_ollama_chat_rejects_unapproved_model(self):
        with self.assertRaises(ValueError):
            server._ollama_chat([{'role': 'user', 'content': 'Ciao'}], 'untrusted:latest')

    def test_active_provider_routes_to_ollama(self):
        with patch.object(server, '_ai_provider_meta', return_value={'provider': 'ollama_local', 'model': 'qwen3:4b'}), patch.object(server, '_ollama_chat', return_value='OK') as chat:
            result = server._ai_provider_request([{'role': 'user', 'content': 'Test'}])
        self.assertEqual(result, 'OK')
        chat.assert_called_once()

    def test_ui_explains_cloudflare_cannot_use_pc_local_agent(self):
        self.assertIn('OLLAMA WINDOWS È DISPONIBILE SOLO CON AVVIA-JARVIS.BAT SUL PC.', HTML)
        self.assertIn('AGENTE IA WINDOWS · OLLAMA', HTML)


if __name__ == '__main__':
    unittest.main()
