import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = (ROOT / 'functions/api/owner/manifest.js').read_text(encoding='utf-8')
WORKSPACE_API = (ROOT / 'functions/api/owner/workspace.js').read_text(encoding='utf-8')
WORKSPACE_UI = (ROOT / 'public/prime-workspace.js').read_text(encoding='utf-8')
HTML = (ROOT / 'public/index.html').read_text(encoding='utf-8')
MIGRATION = (ROOT / 'migrations/0002_prime_workspace.sql').read_text(encoding='utf-8')

class PrimeWorkspace5190Tests(unittest.TestCase):
    def test_workspace_api_requires_same_origin_owner_and_d1(self):
        self.assertIn('isSameOriginRequest(request)', WORKSPACE_API)
        self.assertIn('verifyPrimeSession(bearer(request), env)', WORKSPACE_API)
        self.assertIn("if (!env.AETHER_DB) return { response: dbMissing() }", WORKSPACE_API)

    def test_records_are_scoped_to_signed_owner_subject(self):
        self.assertIn('context.owner.sub', WORKSPACE_API)
        self.assertIn('WHERE owner_id = ?', WORKSPACE_API)
        self.assertIn('PRIMARY KEY (owner_id, item_id)', MIGRATION)

    def test_vault_accepts_ciphertext_only(self):
        self.assertIn("content.startsWith('enc:v1:')", WORKSPACE_API)
        self.assertIn("name: 'AES-GCM'", WORKSPACE_UI)
        self.assertIn("name: 'PBKDF2'", WORKSPACE_UI)
        self.assertIn('Il server ha ricevuto soltanto il testo cifrato', WORKSPACE_UI)

    def test_automation_actions_are_allowlisted(self):
        self.assertIn('ALLOWED_AUTOMATIONS', WORKSPACE_API)
        self.assertIn('ALLOWED_AUTOMATIONS.has(action)', WORKSPACE_API)
        self.assertIn('MODULE_ACTIONS', WORKSPACE_UI)

    def test_modules_have_real_workspace_handlers(self):
        for module in ['agent-orchestrator', 'memory', 'radar', 'knowledge', 'automation', 'vault', 'backup', 'simulator', 'design', 'network', 'watch', 'fog-os']:
            self.assertIn(module, WORKSPACE_UI)
        self.assertIn("module.workspace", HTML)
        self.assertIn('JarvisPrimeWorkspace.handleVoiceCommand', HTML)


    def test_voice_routes_cover_prime_workspace_operations(self):
        for phrase in ['salva in fog knowledge', 'cerca in fog knowledge', 'cerca in fog memory', 'avvia ricerca', 'crea automazione quando dico', 'esporta backup', 'avvia simulazione', 'crea tavola']:
            self.assertIn(phrase, HTML.lower())
        for token in ['runVoiceAutomation', 'actionAliases', 'pendingRadarQuery', 'pendingMemoryQuery']:
            self.assertIn(token, WORKSPACE_UI)

    def test_cad_lab_is_real_parametric_workspace_not_planned(self):
        self.assertIn("id: 'cad-lab'", MANIFEST)
        self.assertIn("workspace: 'cad-lab'", MANIFEST)
        self.assertIn("status: 'limited'", MANIFEST)
        self.assertIn('async function renderCadLab', WORKSPACE_UI)
        self.assertIn('STLExporter', WORKSPACE_UI)
        self.assertIn('GLTFExporter', WORKSPACE_UI)
        self.assertNotIn('FOG CAD LAB è pianificato ma non ancora implementato', HTML)

    def test_d1_migration_has_workspace_index(self):
        self.assertIn('CREATE TABLE IF NOT EXISTS prime_owner_workspace', MIGRATION)
        self.assertIn('idx_prime_owner_workspace_kind_updated', MIGRATION)

if __name__ == '__main__':
    unittest.main()
