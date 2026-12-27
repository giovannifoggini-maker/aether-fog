from pathlib import Path
import json
import unittest

ROOT = Path(__file__).resolve().parents[1]

class SchematikCxxIntegration5301Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.workspace = (ROOT / 'prime-workspace.js').read_text(encoding='utf-8')
        cls.bridge = (ROOT / 'schematik-bridge.js').read_text(encoding='utf-8')
        cls.index = (ROOT / 'index.html').read_text(encoding='utf-8')
        cls.manifest = (ROOT / 'functions/api/owner/manifest.js').read_text(encoding='utf-8')
        cls.shared = (ROOT / 'functions/api/_shared.js').read_text(encoding='utf-8')

    def test_schematik_workspace_is_registered_and_visible_in_fog_lab(self):
        self.assertIn("'fog-schematik-bridge': [", self.workspace)
        self.assertIn("['FOG SCHEMATIK BUILDER'", self.workspace)
        self.assertIn("id: 'fog-schematik-bridge'", self.manifest)
        self.assertIn("id: 'fog-micro-lab'", self.manifest)

    def test_voice_commands_route_to_schematik_bridge(self):
        self.assertIn('pendingSchematikRequest', self.workspace)
        self.assertIn('state.pendingSchematikRequest=match[1].trim()', self.workspace)
        self.assertIn("open('fog-schematik-bridge',{surface:'foglab'})", self.workspace)
        intent_start = self.workspace.index('const directPatterns=[')
        intent_end = self.workspace.index('if(directPatterns.some', intent_start)
        intent_block = self.workspace[intent_start:intent_end]
        self.assertIn('usa|avvia|apri', intent_block)
        self.assertIn('crea|programma|progetta|genera|scrivi|sviluppa', intent_block)
        self.assertIn(r'c\+\+', intent_block)
        self.assertIn(r'(?:crea|programma|progetta|genera|scrivi|sviluppa)\s+(?:in\s+)?c\+\+', self.workspace)

    def test_t_embed_profile_has_board_specific_known_pin_details(self):
        for pin in ('GPIO15', 'GPIO13', 'GPIO10', 'GPIO12', 'GPIO11', 'GPIO9', 'GPIO7', 'GPIO5', 'GPIO6', 'GPIO45', 'GPIO42', 'GPIO47', 'GPIO21', 'GPIO14', 'GPIO48'):
            self.assertIn(pin, self.bridge)
        self.assertIn('3.3 V logic', self.bridge)
        self.assertIn('CC1101', self.bridge)

    def test_micro_lab_supports_arduino_and_esp_idf_source_preflight(self):
        self.assertIn("value:'esp-idf'", self.workspace)
        self.assertIn('app_main', self.workspace)
        self.assertIn('CMakeLists.txt', self.workspace)
        self.assertIn('setup()', self.workspace)
        self.assertIn('loop()', self.workspace)

    def test_bridge_import_is_bounded_and_path_safe(self):
        self.assertIn('MAX_FILES = 40', self.bridge)
        self.assertIn('MAX_FILE_BYTES = 120 * 1024', self.bridge)
        self.assertIn('MAX_TOTAL_BYTES = 2 * 1024 * 1024', self.bridge)
        self.assertIn("part === '..'", self.bridge)
        self.assertIn('flags & 1', self.bridge)

    def test_official_schematik_generation_is_not_misrepresented_as_an_api(self):
        self.assertIn('in sola lettura', self.workspace)
        self.assertIn('https://www.schematik.io/app', self.bridge)
        self.assertIn('APRI SCHEMATIK', self.workspace)
        self.assertIn('IMPORTA IN FOG MICRO LAB', self.workspace)

    def test_owner_identity_and_existing_roles_are_unchanged(self):
        self.assertIn("displayName: 'Giovanni'", self.shared)
        self.assertIn("displayName: 'Greg'", self.shared)
        self.assertIn("if (role === 'owner')", self.shared)
        self.assertIn("if (role === 'semi_owner')", self.shared)

    def test_release_metadata_and_public_helper_are_current(self):
        package = json.loads((ROOT / 'package.json').read_text(encoding='utf-8'))
        manifest = json.loads((ROOT / 'manifest.webmanifest').read_text(encoding='utf-8'))
        self.assertEqual(package['version'], '5.30.3')
        self.assertEqual(manifest['version'], '5.30.3')
        self.assertIn('/schematik-bridge.js?v=5303', self.index)
        self.assertEqual((ROOT / 'schematik-bridge.js').read_bytes(), (ROOT / 'public/schematik-bridge.js').read_bytes())

if __name__ == '__main__':
    unittest.main()
