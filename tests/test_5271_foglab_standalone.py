from pathlib import Path
import unittest
import json

ROOT = Path(__file__).resolve().parents[1]


class FogLabStandalone5271Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = (ROOT / 'index.html').read_text(encoding='utf-8')
        cls.workspace = (ROOT / 'prime-workspace.js').read_text(encoding='utf-8')
        cls.manifest = (ROOT / 'functions/api/owner/manifest.js').read_text(encoding='utf-8')

    def test_fog_lab_is_removed_from_prime_owner_catalog(self):
        self.assertNotIn("id: 'fog-lab'", self.manifest)
        self.assertIn("id: 'cad-lab'", self.manifest)
        self.assertIn("id: 'morsechat'", self.manifest)

    def test_top_level_fog_lab_button_is_inserted_next_to_prime(self):
        self.assertIn("launch.id='primeLaunch'", self.html)
        self.assertIn("launch.id='fogLabLaunch'", self.html)
        self.assertIn("launch.textContent='FOG LAB'", self.html)
        self.assertIn("top.insertBefore(launch,settings||null)", self.html)
        self.assertIn("const fogLaunch=$('fogLabLaunch');if(fogLaunch)fogLaunch.hidden=false", self.html)

    def test_fog_lab_has_its_own_modal_and_workspace_mount(self):
        self.assertIn("modal.id='fogLabModal'", self.html)
        self.assertIn('id="fogLabWorkspaceHost"', self.html)
        self.assertIn('id="fogLabClose"', self.html)
        self.assertIn('FOGLABS · LABORATORY OPERATIONS', self.html)
        self.assertIn('window.aetherOpenFogLab=openFogLab', self.html)
        self.assertIn("window.JarvisPrimeWorkspace?.open('fog-lab',{surface:'foglab'})", self.html)

    def test_workspace_mount_switches_between_separate_hosts(self):
        self.assertIn("state.surface === 'foglab' ? $('fogLabWorkspaceHost') : $('primeModuleGroups')", self.workspace)
        self.assertIn("if (panel.parentElement !== host) host.append(panel)", self.workspace)
        self.assertIn("options.surface === 'foglab' || id === 'fog-lab'", self.workspace)
        self.assertIn("options.surface === 'prime'", self.workspace)
        self.assertIn("closeSurface, handleVoiceCommand", self.workspace)

    def test_fog_lab_voice_command_opens_standalone_category(self):
        self.assertIn("open('fog-lab', { surface: 'foglab' })", self.workspace)
        self.assertIn("window.aetherOpenFogLab==='function'?await window.aetherOpenFogLab()", self.html)

    def test_release_metadata_is_5273(self):
        package = json.loads((ROOT / 'package.json').read_text(encoding='utf-8'))
        manifest = json.loads((ROOT / 'manifest.webmanifest').read_text(encoding='utf-8'))
        self.assertEqual(package['version'], '5.27.3')
        self.assertEqual(manifest['version'], '5.27.3')
        self.assertIn('/prime-workspace.js?v=5273', self.html)

    def test_public_assets_are_synchronized(self):
        self.assertEqual((ROOT / 'index.html').read_bytes(), (ROOT / 'public/index.html').read_bytes())
        self.assertEqual((ROOT / 'prime-workspace.js').read_bytes(), (ROOT / 'public/prime-workspace.js').read_bytes())
        self.assertEqual((ROOT / 'manifest.webmanifest').read_bytes(), (ROOT / 'public/manifest.webmanifest').read_bytes())
        self.assertEqual((ROOT / 'sw.js').read_bytes(), (ROOT / 'public/sw.js').read_bytes())

    def test_fog_lab_has_scoped_responsive_design(self):
        self.assertIn('foglab-workspace', self.workspace)
        self.assertIn('foglab-form-grid', self.workspace)
        self.assertIn('.prime-workspace-panel.foglab-panel', self.workspace)
        self.assertIn('@media(max-width:760px)', self.workspace)

    def test_task_board_and_measurement_log_are_real_records(self):
        self.assertIn("task:'ATTIVITÀ'", self.workspace)
        self.assertIn("measurement:'MISURAZIONE'", self.workspace)
        self.assertIn('WORKSHOP BOARD', self.workspace)
        self.assertIn('REGISTRA MISURAZIONE', self.workspace)
        self.assertIn('taskStatus', self.workspace)

    def test_equipment_maintenance_reminders_are_present(self):
        self.assertIn('PROSSIMO CONTROLLO / CALIBRAZIONE', self.workspace)
        self.assertIn('MANUTENZIONE E CALIBRAZIONE', self.workspace)
        self.assertIn('drawMaintenance()', self.workspace)

    def test_d1_titles_are_normalized_and_empty_tasks_have_content(self):
        self.assertIn("replace(/^\\[FOG LAB\\]\\s*(?:PROGETTO|ESPERIMENTO|COMPONENTE|ATTREZZATURA|ATTIVITÀ|MISURAZIONE|DISTINTA BASE|VERIFICA TEST|MAPPA CABLAGGI)", self.workspace)
        self.assertIn("taskNotes.value.trim()||'Attività registrata nel workshop board.'", self.workspace)

    def test_recent_records_use_a_child_mount_and_filter(self):
        self.assertIn("id:'fogLabRecent',class:'prime-workspace-list'", self.workspace)
        self.assertIn('Cerca progetti, componenti, pin, misure, note', self.workspace)

    def test_workspace_version_and_public_assets_are_5273(self):
        self.assertIn('/prime-workspace.js?v=5273', self.html)
        package = json.loads((ROOT / 'package.json').read_text(encoding='utf-8'))
        self.assertEqual(package['version'], '5.27.3')


if __name__ == '__main__':
    unittest.main()
