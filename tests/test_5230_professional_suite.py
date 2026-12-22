import re
import unittest
import collections
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = (ROOT / 'functions/api/owner/manifest.js').read_text(encoding='utf-8')
WORKSPACE = (ROOT / 'prime-workspace.js').read_text(encoding='utf-8')
TOOLS = (ROOT / 'prime-professional-tools.js').read_text(encoding='utf-8')
INDEX = (ROOT / 'index.html').read_text(encoding='utf-8')
PUBLIC_INDEX = (ROOT / 'public/index.html').read_text(encoding='utf-8')


class ProfessionalSuite5230Tests(unittest.TestCase):
    def test_owner_manifest_remains_server_authenticated(self):
        self.assertIn('verifyOwnerSession(token, env)', MANIFEST)
        self.assertIn('Accesso PRIME negato', MANIFEST)
        self.assertIn('return json({ ok: true, edition: \'JARVIS PRIME\'', MANIFEST)

    def test_catalogue_contains_the_151_module_suite_without_standalone_fog_lab(self):
        entries = re.findall(r"\{\s*id:\s*['\"]([^'\"]+)['\"]([\s\S]*?)\}", MANIFEST)
        unique = {}
        for module_id, body in entries:
            unique.setdefault(module_id, body)
        self.assertEqual(len(unique), 151)
        self.assertEqual(len(re.findall(r"voice:\s*['\"]", ''.join(unique.values()))), 151)
        statuses = collections.Counter(re.findall(r"status:\s*['\"]([^'\"]+)['\"]", ''.join(unique.values())))
        self.assertEqual(statuses, {'ready': 39, 'limited': 100, 'foundation': 4, 'planned': 8})

    def test_every_prime_catalogue_item_has_a_manual_entry_point(self):
        entries = re.findall(r"\{\s*id:\s*['\"]([^'\"]+)['\"]([\s\S]*?)\}", MANIFEST)
        self.assertGreaterEqual(len(entries), 110)
        missing = []
        for module_id, body in entries:
            if not re.search(r"\b(workspace|action)\s*:", body):
                missing.append(module_id)
        self.assertIn('if (!module.workspace && !module.action) module.workspace = `pro-tool:${module.id}`', MANIFEST)
        self.assertLessEqual(len(missing), 17, 'Numero inatteso di voci senza route statica: ' + ', '.join(missing))

    def test_pro_tool_workspace_router_is_registered(self):
        self.assertIn("String(id).startsWith('pro-tool:')", WORKSPACE)
        self.assertIn("window.JarvisProfessionalTools?.render", WORKSPACE)
        self.assertIn("/^fog-[a-z0-9-]{2,64}$/", WORKSPACE)

    def test_voice_router_uses_each_server_catalogue_phrase(self):
        self.assertIn('window.JarvisPrimeManifest=manifest', INDEX)
        self.assertIn('(window.JarvisPrimeManifest || []).find(module =>', WORKSPACE)
        self.assertIn('(window.JarvisPrimeManifest || []).some(module =>', WORKSPACE)
        self.assertIn('module.voice ||', WORKSPACE)

    def test_browser_toolbench_is_loaded_and_published(self):
        self.assertIn('/prime-professional-tools.js?v=5264', INDEX)
        self.assertIn('/prime-professional-tools.js?v=5264', PUBLIC_INDEX)
        self.assertEqual((ROOT/'prime-professional-tools.js').read_bytes(), (ROOT/'public/prime-professional-tools.js').read_bytes())

    def test_real_local_workbenches_are_available(self):
        for fn in ['renderDataCleaner', 'renderVersionControl', 'renderTestFactory', 'renderDatabaseVisualizer', 'renderMacroStudio', 'encodeNormalizedWav']:
            self.assertIn('function ' + fn, TOOLS)
        self.assertIn('Differenza pixel media', TOOLS)
        self.assertIn('ESPORTA WAV NORMALIZZATO', TOOLS)

    def test_all_new_workspace_openings_are_owner_gated(self):
        start = WORKSPACE.index('  async function open(id, options = {}) {')
        end = WORKSPACE.index('\n  function normalize(', start)
        body = WORKSPACE[start:end]
        self.assertIn("const p = profile(); if (!p || p.role !== 'owner'", body)
        self.assertIn("await ownerFetch('/api/owner/status')", body)

    def test_root_and_public_entrypoints_are_identical(self):
        self.assertEqual(INDEX, PUBLIC_INDEX)


if __name__ == '__main__':
    unittest.main()
