from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class BackgroundNavigationOnly5260Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = (ROOT / 'index.html').read_text(encoding='utf-8')
        cls.public_html = (ROOT / 'public' / 'index.html').read_text(encoding='utf-8')

    def test_background_mode_only_uses_swipe_and_air_pointer_not_shortcut_poses(self):
        start = self.html.index('function updateHandGestureCommands(handLandmarks)')
        end = self.html.index('function updatePoseHandTracking(', start)
        block = self.html[start:end]
        bg_start = block.index('if(cameraBackgroundMode){')
        bg_end = block.index("if(airPointerElement)airPointerElement.classList.remove('active','pinch');", bg_start)
        background = block[bg_start:bg_end]
        self.assertIn("gesture==='pinch'", background)
        self.assertIn("gesture!=='openPalm'", background)
        self.assertIn('detectOpenPalmSwipe(hand,now)', background)
        self.assertIn('navigateBackgroundPrimeModule(swipe===\'next\'?1:-1)', background)
        self.assertNotIn('executeHandGesture(gesture)', background)
        self.assertIn('return;', background)
        self.assertIn("'mission-control','vision'", self.html)

    def test_air_pointer_only_selects_navigation_and_prime_controls(self):
        start = self.html.index('function updateAirPointer(')
        end = self.html.index('async function executeHandGesture(', start)
        block = self.html[start:end]
        self.assertIn('.prime-card button:not(:disabled)', block)
        self.assertIn('.prime-launch', block)
        self.assertIn('.manual-nav-toolbar .subbtn', block)
        self.assertIn('target.click()', block)
        self.assertNotIn('button:not(:disabled)', block.replace('.prime-card button:not(:disabled)', ''))

    def test_camera_indicator_is_visible_and_status_updates_are_deduplicated(self):
        self.assertIn('jarvisCameraPrivacyIndicator', self.html)
        start = self.html.index('function updateCameraPrivacyIndicator(')
        end = self.html.index('function hideCameraPrivacyIndicator(', start)
        block = self.html[start:end]
        self.assertIn('cameraPrivacyIndicator.hidden=false', block)
        self.assertIn('cameraPrivacyText.textContent!==next', block)
        self.assertIn('SPEGNI', self.html)

    def test_explicit_voice_commands_start_and_stop_background_camera(self):
        start = self.html.index('// Background gesture camera:')
        end = self.html.index("if(/\\b(?:apri|mostra)\\s+(?:la\\s+)?(?:webcam", start)
        route = self.html[start:end]
        self.assertIn('attiva|avvia|accendi', route)
        self.assertIn('webcam|videocamera|fotocamera|camera', route)
        self.assertIn("startCamera({background:true,facingMode:'user'})", route)
        self.assertIn('spegni|disattiva|ferma|arresta', route)
        self.assertNotIn("$('cameraModal').classList.add('open')", route)

    def test_entrypoints_and_service_worker_versions_match(self):
        self.assertEqual(self.html, self.public_html)
        self.assertIn('5.26.4', (ROOT / 'sw.js').read_text(encoding='utf-8'))
        self.assertEqual((ROOT / 'sw.js').read_text(encoding='utf-8'), (ROOT / 'public/sw.js').read_text(encoding='utf-8'))

if __name__ == '__main__':
    unittest.main()
