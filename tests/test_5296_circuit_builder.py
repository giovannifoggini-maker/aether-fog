import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

class CircuitBuilder5297Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.workspace = (ROOT / 'prime-workspace.js').read_text(encoding='utf-8')
        cls.html = (ROOT / 'index.html').read_text(encoding='utf-8')
        cls.solver = (ROOT / 'fog-circuit-solver.js').read_text(encoding='utf-8')
        cls.package = json.loads((ROOT / 'package.json').read_text(encoding='utf-8'))
        cls.manifest = json.loads((ROOT / 'manifest.webmanifest').read_text(encoding='utf-8'))

    def test_interactive_builder_is_in_the_fog_circuits_workspace(self):
        self.assertIn("circuits: ['FOG CIRCUITS LAB'", self.workspace)
        self.assertIn('async function renderCircuitBuilder(body)', self.workspace)
        self.assertIn('await renderCircuitBuilder(body)', self.workspace)
        self.assertIn('COLLEGA TERMINALI', self.workspace)
        self.assertIn('ESPORTA PROGETTO JSON', self.workspace)
        self.assertIn('ARCHIVIA SU FOG KNOWLEDGE', self.workspace)
        self.assertIn("if (id === 'circuits') options = { ...options, surface: 'foglab' };", self.workspace)
        self.assertIn('normalizeCircuitPayload(parsed)', self.workspace)
        self.assertIn('normalizeCircuitPayload({ ...saved, format:', self.workspace)

    def test_solver_reports_voltage_current_power_and_faults(self):
        for token in ('sourceVoltage', 'sourceCurrent', 'sourcePower', 'totalDissipation', 'SHORT_CIRCUIT', 'NON COLLEGATO'):
            self.assertIn(token, self.solver)
        self.assertIn('POTENZA DISSIPATA', self.workspace)
        self.assertIn('CORRENTE TOTALE', self.workspace)

    def test_virtual_simulation_is_limited_to_extra_low_voltage(self):
        self.assertIn('c.value > 12', self.solver)
        self.assertIn('fino a 12 V', self.workspace)
        self.assertIn('nessun controllo di hardware reale', self.workspace)

    def test_foglab_theme_is_scoped_black_amber_and_square(self):
        self.assertIn('#fogLabModal .fog-lab-shell', self.workspace)
        self.assertIn('border-radius:0!important', self.workspace)
        self.assertIn('rgba(255,177,59', self.workspace)
        for legacy_green in ('rgba(86,230,151', 'rgba(73,224,145', 'rgba(135,197,151', 'rgba(112,198,139', 'rgba(7,15,11', '#080e0c', '#89eeb1'):
            self.assertNotIn(legacy_green, self.workspace)
        self.assertIn("ctx.strokeStyle='#dca45f'", self.workspace)
        self.assertIn('0xdca45f', self.workspace)
        self.assertIn("scene.background=new THREE.Color('#030303')", self.workspace)
        self.assertIn("const palette={ambra:'#dca45f',oro:'#f0bd70',bronzo:'#a87435',sabbia:'#e8c58d',avorio:'#f6e8cc',grafite:'#44403a'}", self.workspace)

    def test_standalone_fog_viewer_uses_black_amber_square_ui(self):
        viewer = (ROOT / 'viewer3d.html').read_text(encoding='utf-8')
        self.assertIn('foglab-viewer-amber-5297', viewer)
        self.assertIn('scene.background=new THREE.Color(0x030303)', viewer)
        self.assertIn('new THREE.DirectionalLight(0xd38c42', viewer)
        self.assertNotIn('new THREE.AxesHelper', viewer)
        self.assertIn('border-radius:0!important', viewer)

    def test_release_and_public_solver_are_registered(self):
        self.assertEqual(self.package['version'], '5.30.1')
        self.assertEqual(self.manifest['version'], '5.30.1')
        self.assertIn('/fog-circuit-solver.js?v=5297', self.html)
        self.assertEqual((ROOT / 'fog-circuit-solver.js').read_bytes(), (ROOT / 'public/fog-circuit-solver.js').read_bytes())

    def test_account_permissions_are_not_changed_by_circuit_module(self):
        shared = (ROOT / 'functions/api/_shared.js').read_text(encoding='utf-8')
        self.assertIn("displayName: 'Giovanni'", shared)
        self.assertIn("displayName: 'Greg'", shared)
        self.assertIn("['owner', 'semi_owner']", self.workspace)

if __name__ == '__main__':
    unittest.main()
