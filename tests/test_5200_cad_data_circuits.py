import unittest
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
MANIFEST = (ROOT / 'functions/api/owner/manifest.js').read_text(encoding='utf-8')
WORKSPACE = (ROOT / 'public/prime-workspace.js').read_text(encoding='utf-8')
HTML = (ROOT / 'public/index.html').read_text(encoding='utf-8')
API = (ROOT / 'functions/api/owner/workspace.js').read_text(encoding='utf-8')

class CADDataCircuits5200Tests(unittest.TestCase):
    def test_cad_workspace_has_parametric_solids_and_transforms(self):
        for token in ['box','cylinder','sphere','cone','torus','applySelected','duplicateSelected','deleteSelected','frameScene']:
            self.assertIn(token, WORKSPACE)
        self.assertIn('STLExporter', WORKSPACE)
        self.assertIn('GLTFExporter', WORKSPACE)
        self.assertIn('FOGLABS-CAD-PROJECT', WORKSPACE)
        for command in ['duplica (?:il )?solido','sposta (?:il )?solido','imposta dimensioni','cambia materiale','esporta modello stl','esporta modello glb']:
            self.assertIn(command, WORKSPACE)

    def test_cad_projects_are_owner_workspace_knowledge_records(self):
        self.assertIn("kind:'knowledge'", WORKSPACE)
        self.assertIn("app:'Fog CAD Lab'", WORKSPACE)
        self.assertIn("verifyPrimeSession(bearer(request), env)", API)

    def test_data_lab_parses_and_analyzes_csv(self):
        self.assertIn('function parseDelimited', WORKSPACE)
        self.assertIn('async function renderDataLab', WORKSPACE)
        for token in ['STATISTICHE DESCRITTIVE','ESPORTA CSV','SALVA DATASET SU D1','parseDelimited']:
            self.assertIn(token, WORKSPACE)

    def test_circuits_lab_is_low_voltage_and_has_rc_simulation(self):
        self.assertIn('async function renderCircuits', WORKSPACE)
        self.assertIn('PARTITORE RESISTIVO', WORKSPACE)
        self.assertIn('RISPOSTA RC', WORKSPACE)
        self.assertIn('MAX 12', WORKSPACE)
        self.assertIn('nessun controllo di hardware reale', WORKSPACE)
        self.assertIn('state.circuits={runDivider', WORKSPACE)
        self.assertIn('simula circuito rc con resistenza', WORKSPACE)
        self.assertIn("id: 'circuits'", MANIFEST)

    def test_new_modules_have_manifest_and_voice_access(self):
        for module in ["id: 'cad-lab'", "id: 'data-lab'", "id: 'circuits'"]:
            self.assertIn(module, MANIFEST)
        for phrase in ['cad\\s*lab','data\\s*lab','circuits']:
            self.assertIn(phrase, HTML)
        self.assertIn('window.JarvisPrimeWorkspace.handleVoiceCommand', HTML)
        self.assertIn('calcola partitore con', HTML)

    def test_three_import_map_exists_for_cad_and_viewer_addons(self):
        self.assertIn('type="importmap"', HTML)
        self.assertIn('three/addons/', HTML)

if __name__ == '__main__':
    unittest.main()
