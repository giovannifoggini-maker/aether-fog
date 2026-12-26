from pathlib import Path
import json
import unittest

ROOT = Path(__file__).resolve().parents[1]

class FogLabUnifiedSuiteTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.workspace = (ROOT / 'prime-workspace.js').read_text(encoding='utf-8')
        cls.index = (ROOT / 'index.html').read_text(encoding='utf-8')

    def test_all_new_departments_are_registered_and_rendered(self):
        modules = [
            'fog-core', 'fog-vision', 'fog-robotics', 'fog-automation',
            'fog-web-scan', 'fog-fact-check', 'fog-trend', 'fog-link-map',
            'fog-doc-ai', 'fog-compare', 'fog-knowledge'
        ]
        for module in modules:
            self.assertIn("'" + module + "': [", self.workspace)
            self.assertIn("id === '" + module + "'", self.workspace)
        self.assertIn('DEPARTMENTS · SISTEMI INTEGRATI FOG LAB', self.workspace)

    def test_core_diagnostics_uses_real_service_and_browser_capability_checks(self):
        self.assertIn("ownerFetch('/api/owner/health')", self.workspace)
        self.assertIn("ownerFetch('/api/owner/status')", self.workspace)
        self.assertIn('navigator.hardwareConcurrency', self.workspace)
        self.assertIn('performance.memory', self.workspace)
        self.assertIn('HARDWARE', self.workspace)
        self.assertIn('NON TESTATO', self.workspace)

    def test_vision_and_robotics_open_existing_operational_tools(self):
        self.assertIn("open('foglab-xray',{surface:'foglab'})", self.workspace)
        self.assertIn("open('scanner',{surface:'foglab'})", self.workspace)
        self.assertIn("$('cameraBtn')", self.workspace)
        self.assertIn("$('esp32Btn')", self.workspace)
        self.assertIn("open('fog-micro-lab',{surface:'foglab'})", self.workspace)
        self.assertIn("open('circuits',{surface:'foglab'})", self.workspace)

    def test_research_suite_fetches_sources_and_uses_configured_ai(self):
        self.assertIn("fetch('/api/research'", self.workspace)
        self.assertIn('requestWorkspaceAI(', self.workspace)
        for mode in ('fact-check', 'trend', 'compare', 'web-scan', 'link-map'):
            self.assertIn("'" + mode + "':", self.workspace)
        self.assertIn('FOG DOCUMENT AI', self.workspace)
        self.assertIn('pdfjs-dist@4.10.38', self.workspace)
        self.assertIn('FOG KNOWLEDGE', self.workspace)

    def test_voice_router_can_open_departments_and_dispatch_special_actions(self):
        for phrase in ('aether core', 'fog vision', 'fog robotics', 'fog automation', 'fog fact check', 'fog document ai', 'fog knowledge'):
            self.assertIn("'" + phrase + "'", self.workspace)
        self.assertIn("open('fog-fact-check',{surface:'foglab'})", self.workspace)
        self.assertIn("open('fog-compare',{surface:'foglab'})", self.workspace)
        self.assertIn('window.JarvisPrimeWorkspace.handleVoiceCommand(text)', self.index)
        self.assertIn("normalize(text).replace(/^(?:aether|jarvis) /, '')", self.workspace)
        self.assertIn('const professionalToolIntent = window.JarvisPrimeWorkspace?.isPrimeVoiceIntent?.(text) === true', self.index)

    def test_automation_actions_are_limited_to_registered_modules(self):
        self.assertIn("open_fog_core: 'fog-core'", self.workspace)
        self.assertIn("open_fog_vision: 'fog-vision'", self.workspace)
        self.assertIn("open_fog_robotics: 'fog-robotics'", self.workspace)
        self.assertIn("open_fog_fact_check: 'fog-fact-check'", self.workspace)
        self.assertIn("if (['fog-core','fog-vision'", self.workspace)

    def test_release_metadata_and_public_workspaces_match(self):
        package = json.loads((ROOT / 'package.json').read_text(encoding='utf-8'))
        manifest = json.loads((ROOT / 'manifest.webmanifest').read_text(encoding='utf-8'))
        self.assertEqual(package['version'], '5.29.9')
        self.assertEqual(manifest['version'], '5.29.9')
        self.assertIn('/prime-workspace.js?v=5297', self.index)
        self.assertEqual((ROOT / 'prime-workspace.js').read_bytes(), (ROOT / 'public/prime-workspace.js').read_bytes())
        self.assertEqual((ROOT / 'index.html').read_bytes(), (ROOT / 'public/index.html').read_bytes())

if __name__ == '__main__':
    unittest.main()
