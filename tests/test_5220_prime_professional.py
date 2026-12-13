import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = (ROOT / 'functions/api/owner/manifest.js').read_text(encoding='utf-8')
HTML = (ROOT / 'public/index.html').read_text(encoding='utf-8')
WORKSPACE = (ROOT / 'public/prime-workspace.js').read_text(encoding='utf-8')


class PrimeProfessional5220Tests(unittest.TestCase):
    def test_expansion_manifest_is_server_owner_gated(self):
        self.assertIn('verifyOwnerSession(token, env)', MANIFEST)
        self.assertIn("if (!owner) return json", MANIFEST)
        self.assertIn("edition: 'JARVIS PRIME'", MANIFEST)
        for module_id in ['professional-mode', 'prime-emergency', 'fog-autopilot-x', 'fog-cad-pro', 'fog-3d-scanner-pro', 'fog-security-audit', 'fog-document-scanner', 'fog-personal-manager', 'fog-global-radar', 'fog-global-radar', 'fog-voice-memory', 'fog-visual-desktop', 'fog-universal-search', 'fog-trust-layer']:
            self.assertIn("id: '%s'" % module_id, MANIFEST)

    def test_every_new_workspace_is_registered_and_routed(self):
        ids = ['memory-graph', 'reasoning-lab', 'agent-factory', 'personal-manager', 'universal-search', 'activity-stream', 'trust-layer']
        for module_id in ids:
            self.assertRegex(WORKSPACE, rf"['\"]?{re.escape(module_id)}['\"]?\s*:")
            self.assertIn("id === '%s'" % module_id, WORKSPACE)

    def test_professional_mode_has_random_official_spotify_embed(self):
        self.assertIn('crypto.getRandomValues(bits)', HTML)
        self.assertIn('https://open.spotify.com/embed/track/', HTML)
        self.assertIn('primeProPlayerHost', HTML)
        self.assertIn('primeEmergencyStop', HTML)
        self.assertIn('https://open.spotify.com', (ROOT / 'public/_headers').read_text(encoding='utf-8'))

    def test_professional_voice_commands_are_owner_gated(self):
        self.assertIn('modalit[aà] professionista', HTML)
        self.assertIn('aetherSetProfessionalMode', HTML)
        self.assertIn('aetherPrimeEmergencyStop', HTML)
        self.assertIn('aetherEnsurePrimeAccess', HTML)
        self.assertIn('const authorized = await window.aetherEnsurePrimeAccess?.()', HTML)
        self.assertNotIn('const opened = await openConsole()', HTML)
        self.assertIn("'fog global radar':'radar'", WORKSPACE)
        self.assertIn("'fog voice memory':'memory'", WORKSPACE)
        self.assertIn("'fog visual desktop':'fog-visual-desktop'", WORKSPACE)
        self.assertIn("target === 'fog-visual-desktop'", WORKSPACE)
        self.assertIn("const openAlias = value.match", WORKSPACE)
        self.assertNotIn('(?:fog )?(.+?)', WORKSPACE)

    def test_personal_manager_metadata_is_sanitized(self):
        api = (ROOT / 'functions/api/owner/workspace.js').read_text(encoding='utf-8')
        self.assertIn("dueAt: cleanText(meta.dueAt || '', 40)", api)
        self.assertIn("priority: ['low', 'normal', 'high']", api)
        self.assertIn("const context = await ownerContext(request, env)", api)

    def test_root_and_public_assets_are_in_sync(self):
        self.assertEqual((ROOT / 'index.html').read_text(encoding='utf-8'), HTML)
        self.assertEqual((ROOT / 'prime-workspace.js').read_text(encoding='utf-8'), WORKSPACE)
        self.assertEqual((ROOT / '_headers').read_text(encoding='utf-8'), (ROOT / 'public/_headers').read_text(encoding='utf-8'))


if __name__ == '__main__':
    unittest.main()
