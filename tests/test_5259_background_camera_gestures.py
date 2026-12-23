from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class BackgroundCameraGestures5259Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = (ROOT / 'index.html').read_text(encoding='utf-8')
        cls.public_html = (ROOT / 'public' / 'index.html').read_text(encoding='utf-8')

    def test_voice_activation_uses_background_mode_without_opening_camera_modal(self):
        route = self.html[self.html.index('// Background gesture camera'):self.html.index("if(/\\b(?:apri|mostra)\\s+(?:la\\s+)?(?:webcam", self.html.index('// Background gesture camera'))]
        self.assertIn("startCamera({background:true,facingMode:'user'})", route)
        self.assertNotIn("$('cameraModal').classList.add('open')", route)
        self.assertIn("$('visionGestureCommands').checked=true", route)
        self.assertIn('Videocamera attivata.', route)

    def test_voice_stop_and_visible_camera_privacy_indicator_exist(self):
        self.assertIn('spegni|disattiva|ferma|arresta', self.html)
        self.assertIn('jarvisCameraPrivacyIndicator', self.html)
        self.assertIn('Videocamera disattivata', self.html)
        self.assertIn("stop.addEventListener('click',()=>{stopCamera();", self.html)

    def test_background_camera_is_not_started_automatically(self):
        self.assertIn("if(/\\b(?:attiva|avvia|accendi)", self.html)
        self.assertIn("cameraBackgroundMode=background", self.html)
        self.assertNotIn("startCamera({background:true", self.html[:self.html.index('async function routeAssistantCommand')])

    def test_background_camera_uses_hands_only_and_skips_object_model(self):
        start = self.html.index('async function startCamera(options={}')
        end = self.html.index("document.addEventListener('visibilitychange',()=>{if(!document.hidden&&cameraStream&&cameraBackgroundMode)", start)
        block = self.html[start:end]
        self.assertIn("const wantHands=background||$('visionTrackHands').checked,wantBody=!background&&$('visionTrackBody').checked", block)
        self.assertIn('if(backgroundObjectAnalysisEnabled){void getCocoModel()', block)
        self.assertNotIn('if(previewRequested||backgroundObjectAnalysisEnabled){void getCocoModel()', block)
        self.assertIn('cameraBackgroundMode', block)

    def test_page_navigation_swipes_and_air_pointer_are_enabled_only_in_background(self):
        self.assertIn('function detectOpenPalmSwipe(landmarks,now)', self.html)
        self.assertIn('function navigateBackgroundPrimeModule(direction)', self.html)
        self.assertIn("swipe==='next'?1:-1", self.html)
        self.assertIn('function updateAirPointer(handLandmarks,now)', self.html)
        self.assertIn(".prime-card button:not(:disabled)", self.html)
        self.assertIn("target.click()", self.html)

    def test_background_camera_persists_when_switching_tabs_and_stops_on_page_unload(self):
        self.assertIn("document.addEventListener('visibilitychange',()=>{if(!document.hidden&&cameraStream&&cameraBackgroundMode)", self.html)
        self.assertNotIn("if(document.hidden&&cameraBackgroundMode){stopCamera(false)", self.html)
        self.assertRegex(self.html, r"window\.addEventListener\('pagehide',\(\)=>\{clearTimeout\(remotePhonePollTimer\);if\(cameraStream\)stopCamera\(false\);\}\)")

    def test_project_entrypoints_and_service_worker_versions_match(self):
        self.assertEqual(self.html, self.public_html)
        self.assertIn('5.26.9', (ROOT/'sw.js').read_text(encoding='utf-8'))
        self.assertEqual((ROOT/'sw.js').read_text(encoding='utf-8'), (ROOT/'public/sw.js').read_text(encoding='utf-8'))

if __name__ == '__main__':
    unittest.main()
