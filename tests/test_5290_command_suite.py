from pathlib import Path
import json
import unittest

ROOT = Path(__file__).resolve().parents[1]

class Jarvis5290CommandSuiteTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.workspace = (ROOT / 'prime-workspace.js').read_text(encoding='utf-8')
        cls.index = (ROOT / 'index.html').read_text(encoding='utf-8')
        cls.manifest = (ROOT / 'functions/api/owner/manifest.js').read_text(encoding='utf-8')

    def test_curated_modules_are_registered_and_rendered(self):
        for module in ('fog-workflow-studio', 'fog-hardware-command', 'fog-intelligence-briefing'):
            self.assertIn("'" + module + "': [", self.workspace)
            self.assertIn("id === '" + module + "'", self.workspace)
            self.assertIn("id: '" + module + "'", self.manifest)

    def test_workflow_uses_allowlisted_modules_and_manual_completion(self):
        self.assertIn('const WORKFLOW_MODULES = [', self.workspace)
        self.assertIn('SEGNA COMPLETATO', self.workspace)
        self.assertIn('SUGGERISCI PASSAGGI CON AETHER', self.workspace)
        self.assertIn('Massimo 20 passaggi per workflow.', self.workspace)
        self.assertIn('Progetta procedure multi-passo', self.workspace)
        self.assertIn('prepara|genera|mostra', self.workspace)
        self.assertIn('crea|imposta|prepara', self.workspace)
        self.assertIn('await state.workflowSuggest?.()', self.workspace)
        self.assertIn('await state.briefingGenerate?.()', self.workspace)

    def test_hardware_monitor_is_explicit_and_read_only(self):
        self.assertIn('navigator.serial.requestPort()', self.workspace)
        self.assertIn('PORTA APERTA', self.workspace)
        self.assertIn('monitor seriale è in sola lettura', self.workspace)
        self.assertNotIn('port.writable.getWriter', self.workspace)
        self.assertIn('if (state.hardware?.stop)', self.workspace)

    def test_briefing_gathers_live_endpoints_and_saves_report(self):
        self.assertIn("ownerFetch('/api/owner/health')", self.workspace)
        self.assertIn("ownerFetch('/api/owner/status')", self.workspace)
        self.assertIn('JARVIS INTELLIGENCE BRIEFING', self.workspace)
        self.assertIn("module:'fog-intelligence-briefing'", self.workspace)

    def test_mission_control_quick_tiles_and_release_version(self):
        self.assertIn('renderMissionQuick(manifest)', self.index)
        self.assertIn('primeMissionTiles', self.index)
        package = json.loads((ROOT / 'package.json').read_text(encoding='utf-8'))
        pwa = json.loads((ROOT / 'manifest.webmanifest').read_text(encoding='utf-8'))
        self.assertEqual(package['version'], '5.29.1')
        self.assertEqual(pwa['version'], '5.29.1')
        self.assertIn('/prime-workspace.js?v=5291', self.index)

if __name__ == '__main__':
    unittest.main()
