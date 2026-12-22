from pathlib import Path
import unittest
from unittest.mock import patch
import desktop_agent

ROOT = Path(__file__).resolve().parents[1]


class FogLab5270Tests(unittest.TestCase):
    def test_fog_lab_is_a_standalone_category_and_workspace(self):
        manifest = (ROOT / 'functions/api/owner/manifest.js').read_text(encoding='utf-8')
        workspace = (ROOT / 'prime-workspace.js').read_text(encoding='utf-8')
        self.assertNotIn("id: 'fog-lab'", manifest)
        html = (ROOT / 'index.html').read_text(encoding='utf-8')
        self.assertIn("launch.id='fogLabLaunch'", html)
        self.assertIn("modal.id='fogLabModal'", html)
        self.assertIn('id=\"fogLabWorkspaceHost\"', html)
        self.assertIn('window.aetherOpenFogLab=openFogLab', html)
        self.assertIn("'fog-lab': ['FOG LAB'", workspace)
        self.assertIn("else if (id === 'fog-lab') await renderFogLab(body);", workspace)
        self.assertIn('function renderFogLab(body)', workspace)

    def test_fog_lab_persists_projects_experiments_inventory_and_equipment(self):
        workspace = (ROOT / 'prime-workspace.js').read_text(encoding='utf-8')
        for item in ['project', 'experiment', 'inventory', 'equipment']:
            self.assertIn(f"{item}:'", workspace)
            self.assertIn(f"persistRecord('{item}'", workspace)
        self.assertIn("list('knowledge')", workspace)
        self.assertIn('FOG LAB] ', workspace)
        self.assertIn('foglabs.fogLab.records.v1', workspace)
        self.assertIn('ESPORTA INVENTARIO CSV', workspace)
        self.assertIn('ESPORTA BACKUP JSON', workspace)
        self.assertIn('IMPORTA BACKUP JSON', workspace)
        self.assertIn('ESEGUI DIAGNOSTICA', workspace)
        self.assertIn('Hardware laboratorio', workspace)

    def test_fog_lab_is_voice_addressable(self):
        workspace = (ROOT / 'prime-workspace.js').read_text(encoding='utf-8')
        self.assertIn('laboratorio\\s+foglabs?', workspace)
        self.assertIn("open('fog-lab', { surface: 'foglab' })", workspace)


class MorseChatDesktopAgent5270Tests(unittest.TestCase):
    def test_agent_has_explicit_morsechat_actions_in_status_allowlist(self):
        self.assertEqual(desktop_agent.BUILD, '1.1.0')
        source = (ROOT / 'desktop_agent.py').read_text(encoding='utf-8')
        self.assertIn('"morsechat_status", "morsechat_send", "morsechat_stop"', source)

    def test_morsechat_status_reports_exactly_one_dedicated_window(self):
        with patch.object(desktop_agent.os, 'name', 'nt'), patch.object(desktop_agent, '_find_morsechat_window', return_value=(12345, True)):
            result = desktop_agent.execute_action({'action': 'morsechat_status', 'confirmed': True})
        self.assertTrue(result['ok'])
        self.assertTrue(result['windowFound'])
        self.assertEqual(result['code'], 'window_ready')

    def test_morsechat_status_reports_ambiguous_window_without_sending(self):
        with patch.object(desktop_agent.os, 'name', 'nt'), patch.object(desktop_agent, '_find_morsechat_window', return_value=(None, True)):
            result = desktop_agent.execute_action({'action': 'morsechat_status', 'confirmed': True})
        self.assertFalse(result['windowFound'])
        self.assertEqual(result['code'], 'window_ambiguous')

    def test_morsechat_send_requires_confirmation_and_calls_existing_guarded_bridge(self):
        with self.assertRaisesRegex(ValueError, 'conferma esplicita'):
            desktop_agent.execute_action({'action': 'morsechat_send', 'message': 'CIAO', 'wpm': 12, 'confirmed': False})
        expected = {'ok': True, 'code': 'sent', 'symbols': 9, 'wpm': 12, 'message': 'sent'}
        with patch.object(desktop_agent, 'transmit_morsechat_message', return_value=expected) as send:
            result = desktop_agent.execute_action({'action': 'morsechat_send', 'message': 'CIAO', 'wpm': 12, 'confirmed': True})
        send.assert_called_once_with('CIAO', 12, True)
        self.assertTrue(result['ok'])
        self.assertEqual(result['action'], 'morsechat_send')

    def test_morsechat_stop_uses_shared_cancel_event(self):
        desktop_agent._morse_send_cancel.clear()
        result = desktop_agent.execute_action({'action': 'morsechat_stop', 'confirmed': True})
        self.assertTrue(desktop_agent._morse_send_cancel.is_set())
        self.assertEqual(result['code'], 'cancel_requested')
        desktop_agent._morse_send_cancel.clear()

    def test_cloudflare_workspace_uses_desktop_agent_facade_not_only_missing_pages_route(self):
        html = (ROOT / 'index.html').read_text(encoding='utf-8')
        workspace = (ROOT / 'prime-workspace.js').read_text(encoding='utf-8')
        self.assertIn('window.JarvisDesktopAgent=', html)
        self.assertIn('morsechatSend', html)
        self.assertIn('async status(){return desktopAgentRefresh({quiet:true});}', html)
        self.assertIn('window.JarvisDesktopAgent.morsechatStatus()', workspace)
        self.assertIn('window.JarvisDesktopAgent.morsechatSend(', workspace)
        self.assertIn('window.JarvisDesktopAgent.morsechatStop()', workspace)


if __name__ == '__main__':
    unittest.main()
