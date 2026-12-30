import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = (ROOT / 'functions/api/owner/manifest.js').read_text(encoding='utf-8')
PUBLIC_WORKSPACE = (ROOT / 'public/prime-workspace.js').read_text(encoding='utf-8')
ROOT_WORKSPACE = (ROOT / 'prime-workspace.js').read_text(encoding='utf-8')


class WorkspaceButtonRegistry5201Tests(unittest.TestCase):
    def test_every_manifest_workspace_has_a_registered_renderer(self):
        workspace_ids = set(re.findall(r"workspace:\s*'([^']+)'", MANIFEST))
        start = PUBLIC_WORKSPACE.index('const MODULES = {')
        end = PUBLIC_WORKSPACE.index('\n  };', start)
        registry = PUBLIC_WORKSPACE[start:end]
        registered_ids = set(re.findall(r"^\s*'?([a-z0-9-]+)'?\s*:\s*\[", registry, re.M))
        self.assertTrue(workspace_ids, 'Manifest has no workspace modules to validate.')
        professional_targets = {item for item in workspace_ids if item.startswith('pro-tool:')}
        missing = workspace_ids - registered_ids - professional_targets
        self.assertEqual(missing, set(),
                         'Manifest workspace IDs missing from MODULES or professional renderer: ' + ', '.join(sorted(missing)))
        self.assertIn('window.JarvisProfessionalTools?.render', PUBLIC_WORKSPACE)
        self.assertIn('await window.JarvisProfessionalTools.render(body, proToolId', PUBLIC_WORKSPACE)

    def test_new_workspaces_are_registered(self):
        for module_id in ['cad-lab', 'data-lab', 'circuits']:
            self.assertRegex(PUBLIC_WORKSPACE, rf"['\"]?{re.escape(module_id)}['\"]?\s*:")

    def test_workspace_sources_are_synchronized(self):
        self.assertEqual(ROOT_WORKSPACE, PUBLIC_WORKSPACE,
                         'Root and deployed public/prime-workspace.js must be identical.')

    def test_open_reports_errors_instead_of_leaving_an_unhandled_rejection(self):
        open_start = PUBLIC_WORKSPACE.index('  async function open(id, options = {}) {')
        open_end = PUBLIC_WORKSPACE.index('\n  function normalize(', open_start)
        open_body = PUBLIC_WORKSPACE[open_start:open_end]
        self.assertIn('const body = beginPanel(id);', open_body)
        self.assertIn('catch (error)', open_body)
        self.assertIn('return { ok: false, message:', open_body)

    def test_button_handler_catches_sync_and_async_failures(self):
        button_start = PUBLIC_WORKSPACE.index('  function button(label, fn, className')
        button_end = PUBLIC_WORKSPACE.index('\n  function notice(', button_start)
        button_body = PUBLIC_WORKSPACE[button_start:button_end]
        self.assertIn('await fn()', button_body)
        self.assertIn('catch (error)', button_body)
        self.assertIn("b.dataset.busy = 'true'", button_body)

    def test_deployed_workspace_script_has_cache_busting_and_no_store(self):
        html = (ROOT / 'public/index.html').read_text(encoding='utf-8')
        headers = (ROOT / 'public/_headers').read_text(encoding='utf-8')
        self.assertIn('/prime-workspace.js?v=5310', html)
        self.assertIn('/prime-professional-tools.js?v=5264', html)
        self.assertRegex(headers, r'/prime-workspace\.js\s+Cache-Control: no-store')


if __name__ == '__main__':
    unittest.main()
