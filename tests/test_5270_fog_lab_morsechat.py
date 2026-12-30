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
        self.assertEqual(desktop_agent.BUILD, '1.5.1')
        source = (ROOT / 'desktop_agent.py').read_text(encoding='utf-8')
        self.assertIn('"morsechat_open", "morsechat_status", "morsechat_send", "morsechat_stop"', source)

    def test_morsechat_status_reports_exactly_one_dedicated_window(self):
        with patch.object(desktop_agent.os, 'name', 'nt'), patch.object(desktop_agent, '_find_morsechat_window', return_value=(12345, True)), patch.object(desktop_agent, '_is_foreground_window', return_value=True):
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
        ready_window = {'ok': True, 'windowFound': True, 'windowForeground': True, 'windowOpened': True, 'pageReady': True, 'browser': 'Chrome'}
        with patch.object(desktop_agent, '_open_morsechat_window', return_value=ready_window) as open_window, patch.object(desktop_agent, 'transmit_morsechat_message', return_value=expected) as send:
            result = desktop_agent.execute_action({'action': 'morsechat_send', 'message': 'CIAO', 'wpm': 12, 'confirmed': True})
        open_window.assert_called_once_with()
        send.assert_called_once_with('CIAO', 12, True)
        self.assertTrue(result['ok'])
        self.assertEqual(result['action'], 'morsechat_send')


    def test_morsechat_open_launches_chrome_as_a_dedicated_app_window(self):
        finds = [(None, False), (9876, True), (9876, True)]
        with patch.object(desktop_agent.os, 'name', 'nt'), \
             patch.object(desktop_agent, '_find_morsechat_window', side_effect=finds), \
             patch.object(desktop_agent, '_resolve_morsechat_browser', return_value=(r'C:\Program Files\Google\Chrome\Application\chrome.exe', 'Chrome')), \
             patch.object(desktop_agent.subprocess, 'Popen') as launch, \
             patch.object(desktop_agent, '_activate_window', return_value=True), \
             patch.object(desktop_agent, '_is_foreground_window', return_value=True), \
             patch.object(desktop_agent.time, 'sleep'):
            result = desktop_agent._open_morsechat_window(wait_seconds=3)
        launch.assert_called_once()
        args = launch.call_args.args[0]
        self.assertIn('--new-window', args)
        self.assertIn('--app=' + desktop_agent.MORSECHAT_URL, args)
        self.assertTrue(result['windowOpened'])
        self.assertTrue(result['pageReady'])
        self.assertEqual(result['browser'], 'Chrome')

    def test_morsechat_send_refuses_without_confirmed_ready_foreground_window(self):
        with patch.object(desktop_agent, '_open_morsechat_window', return_value={'ok': True, 'windowForeground': False, 'pageReady': True}), patch.object(desktop_agent, 'transmit_morsechat_message') as send:
            with self.assertRaisesRegex(RuntimeError, 'in primo piano'):
                desktop_agent.execute_action({'action': 'morsechat_send', 'message': 'CIAO', 'wpm': 12, 'confirmed': True})
        send.assert_not_called()

    def test_morsechat_open_reactivates_existing_dedicated_window(self):
        with patch.object(desktop_agent.os, 'name', 'nt'), patch.object(desktop_agent, '_find_morsechat_window', return_value=(2468, True)), patch.object(desktop_agent, '_activate_window', return_value=True), patch.object(desktop_agent, '_is_foreground_window', return_value=True), patch.object(desktop_agent.time, 'sleep'):
            result = desktop_agent.execute_action({'action': 'morsechat_open', 'confirmed': True})
        self.assertTrue(result['ok'])
        self.assertTrue(result['windowForeground'])
        self.assertTrue(result['pageReady'])
        self.assertEqual(result['action'], 'morsechat_open')

    def test_morsechat_stop_uses_shared_cancel_event(self):
        desktop_agent._morse_send_cancel.clear()
        result = desktop_agent.execute_action({'action': 'morsechat_stop', 'confirmed': True})
        self.assertTrue(desktop_agent._morse_send_cancel.is_set())
        self.assertEqual(result['code'], 'cancel_requested')
        desktop_agent._morse_send_cancel.clear()

    def test_fog_lab_wiring_map_is_persistent_exportable_and_low_voltage_scoped(self):
        workspace = (ROOT / 'prime-workspace.js').read_text(encoding='utf-8')
        self.assertIn("wiring:'MAPPA CABLAGGI'", workspace)
        self.assertIn("persistRecord('wiring'", workspace)
        self.assertIn('WIRING MAP · MAPPATURA PIN E COLLEGAMENTI', workspace)
        self.assertIn('ESPORTA MAPPA CABLAGGI CSV', workspace)
        self.assertIn('Non usare questa scheda per lavori sulla rete elettrica', workspace)

    def test_voice_open_and_send_both_use_the_desktop_window_lifecycle(self):
        workspace = (ROOT / 'prime-workspace.js').read_text(encoding='utf-8')
        self.assertIn('window.JarvisDesktopAgent.morsechatOpen()', workspace)
        self.assertIn('window.JarvisMorseChat?.sendText?.(match[1])', workspace)
        self.assertIn("window.JarvisDesktopAgent.morsechatSend(", workspace)

    def test_cloudflare_workspace_uses_desktop_agent_facade_not_only_missing_pages_route(self):
        html = (ROOT / 'index.html').read_text(encoding='utf-8')
        workspace = (ROOT / 'prime-workspace.js').read_text(encoding='utf-8')
        self.assertIn('window.JarvisDesktopAgent=', html)
        self.assertIn('morsechatSend', html)
        self.assertIn('async status(){return desktopAgentRefresh({quiet:true,userGesture:true});}', html)
        self.assertIn('window.JarvisDesktopAgent.morsechatStatus()', workspace)
        self.assertIn('window.JarvisDesktopAgent.morsechatSend(', workspace)
        self.assertIn('window.JarvisDesktopAgent.morsechatStop()', workspace)


if __name__ == '__main__':
    unittest.main()
