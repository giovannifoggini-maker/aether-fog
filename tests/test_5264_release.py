import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

class Release5264Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = (ROOT / 'index.html').read_text(encoding='utf-8')
        cls.manifest = (ROOT / 'functions/api/owner/manifest.js').read_text(encoding='utf-8')
        cls.studio = (ROOT / 'prime-project-studio.js').read_text(encoding='utf-8')

    def test_persistent_camera_uses_shared_background_video(self):
        self.assertIn('const background=true;', self.html)
        self.assertIn('const previewRequested=options.background===false', self.html)
        self.assertIn('activeCameraVideo=video', self.html)
        self.assertIn('width:320px;height:240px;opacity:.001', self.html)

    def test_global_landmark_overlay_is_rendered_and_cleared(self):
        self.assertIn('jarvisGlobalHandOverlay', self.html)
        self.assertIn('function renderGlobalHandOverlay(hands)', self.html)
        self.assertIn('renderGlobalHandOverlay(lastHandLandmarks)', self.html)
        self.assertIn('globalHandOverlayCtx?.clearRect', self.html)
        self.assertIn('pointer-events:none', self.html)
        self.assertIn('const aspect=Math.max(.5,Math.min(3,sourceW/sourceH))', self.html)
        self.assertIn('const point=(landmark)=>({x:offsetX+', self.html)

    def test_preview_close_does_not_stop_shared_camera(self):
        self.assertIn("$('cameraClose').addEventListener('click',()=>{$('cameraModal').classList.remove('open');hideCameraPreview();renderGlobalHandOverlay(lastHandLandmarks);});", self.html)
        self.assertIn("$('cameraModal').addEventListener('click',e=>{if(e.target===$('cameraModal')){$('cameraModal').classList.remove('open');hideCameraPreview();renderGlobalHandOverlay(lastHandLandmarks);}});", self.html)

    def test_hand_events_remain_available_to_prime_and_3d_viewer(self):
        self.assertIn("new CustomEvent('jarvis:hand-landmarks'", self.html)
        self.assertIn("new CustomEvent('jarvis:hand-landmarks'", self.html)
        self.assertIn('window.__jarvisHandLandmarksSnapshot=handDetail', self.html)
        self.assertIn("window.addEventListener('jarvis:hand-landmarks'", self.html)
        self.assertIn('postHandLandmarksToPrimeViewer(window.__jarvisHandLandmarksSnapshot', self.html)
        self.assertIn('detectForVideo(video,timestamp)', self.html)

    def test_ten_new_modules_are_unique_and_have_workspaces(self):
        ids = re.findall(r'id: "(fog-[a-z0-9-]+)"', self.manifest)
        new_ids = [
            'fog-project-blueprint','fog-state-machine-lab','fog-power-budget-lab','fog-data-contract-studio',
            'fog-ui-prototyper','fog-localization-studio','fog-accessibility-auditor','fog-sensor-calibration-lab',
            'fog-requirements-traceability','fog-compatibility-matrix'
        ]
        for mid in new_ids:
            self.assertEqual(ids.count(mid), 1)
            self.assertIn(f'pro-tool:{mid}', self.manifest)
            self.assertIn(f"'{mid}'", self.studio)

    def test_new_tool_icons_are_unique_and_synced(self):
        ids = [
            'fog-project-blueprint','fog-state-machine-lab','fog-power-budget-lab','fog-data-contract-studio',
            'fog-ui-prototyper','fog-localization-studio','fog-accessibility-auditor','fog-sensor-calibration-lab',
            'fog-requirements-traceability','fog-compatibility-matrix'
        ]
        hashes=[]
        import hashlib
        for mid in ids:
            root_svg = ROOT / 'assets/prime/icons/modules' / f'{mid}.svg'
            public_svg = ROOT / 'public/assets/prime/icons/modules' / f'{mid}.svg'
            self.assertTrue(root_svg.exists())
            self.assertEqual(root_svg.read_bytes(), public_svg.read_bytes())
            content=root_svg.read_text(encoding='utf-8')
            self.assertIn('aria-label="'+mid+'"',content)
            hashes.append(hashlib.sha256(root_svg.read_bytes()).hexdigest())
        self.assertEqual(len(hashes), len(set(hashes)))

    def test_project_studio_loaded_after_toolbench_and_public_mirrored(self):
        self.assertIn('/prime-project-studio.js?v=5264', self.html)
        self.assertIn('5.29.4', (ROOT/'sw.js').read_text(encoding='utf-8'))
        self.assertEqual(__import__('json').loads((ROOT/'manifest.webmanifest').read_text(encoding='utf-8'))['version'], '5.29.4')
        self.assertEqual(self.html, (ROOT/'public/index.html').read_text(encoding='utf-8'))
        self.assertEqual(self.studio, (ROOT/'public/prime-project-studio.js').read_text(encoding='utf-8'))
        self.assertEqual((ROOT/'prime-professional-tools.js').read_bytes(), (ROOT/'public/prime-professional-tools.js').read_bytes())

if __name__ == '__main__':
    unittest.main()
