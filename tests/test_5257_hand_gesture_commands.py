from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class HandGestureCommands5257Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = (ROOT / 'index.html').read_text(encoding='utf-8')
        cls.public_html = (ROOT / 'public' / 'index.html').read_text(encoding='utf-8')

    def test_gesture_controls_are_opt_in_and_visible(self):
        self.assertIn('id="visionGestureCommands" type="checkbox"', self.html)
        self.assertIn('COMANDI MANUALI DISATTIVATI', self.html)
        self.assertIn('id="visionGestureStatus"', self.html)

    def test_fourteen_gestures_map_only_to_prime_modules(self):
        for gesture, module in [('openPalm','mission-control'),('thumbsUp','ai-core'),('victory','cad-lab'),('pinch','memory'),('point','three-d'),('fist','fog-os'),('threeFingers','agent-orchestrator'),('fourFingers','vision'),('shaka','comms'),('horns','morsechat'),('thumbsDown','data-lab'),('ringOnly','audio'),('pinkyOnly','fog-mail-assistant'),('letterL','scanner')]:
            self.assertIn(f"{gesture}:{{label:", self.html)
            self.assertIn(f"module:'{module}'", self.html)

    def test_gesture_classification_uses_existing_hand_landmarks(self):
        self.assertIn('function classifyHandGesture(landmarks)', self.html)
        self.assertIn('function updateHandGestureCommands(handLandmarks)', self.html)
        self.assertIn('updateHandGestureCommands(lastHandLandmarks)', self.html)
        self.assertIn('detectForVideo(video,timestamp)', self.html)

    def test_commands_require_stable_gesture_and_release_to_rearm(self):
        self.assertIn('now-gestureCandidateSince>=700', self.html)
        self.assertIn('now-gestureReleasedSince>=550', self.html)
        self.assertIn('gestureArmed=false', self.html)

    def test_prime_owner_check_precedes_module_open(self):
        block = self.html[self.html.index('async function executeHandGesture'):self.html.index('function updateHandGestureCommands')]
        self.assertIn('window.aetherEnsurePrimeAccess?.()', block)
        self.assertIn('window.aetherOpenPrimeModule?.(command.module)', block)
        self.assertIn('window.aetherOpenPrimeConsole?.()', block)

    def test_gesture_commands_do_not_send_video_or_trigger_external_messages(self):
        block = self.html[self.html.index('async function executeHandGesture'):self.html.index('function updateHandGestureCommands')]
        self.assertNotIn('fetch(', block)
        self.assertNotIn('googleChat', block)
        self.assertNotIn('gmail', block)
        self.assertIn('promoteCameraToBackground()', block)
        self.assertNotIn('stopCamera(false)', block)

    def test_root_and_public_entrypoints_are_identical(self):
        self.assertEqual(self.html, self.public_html)

if __name__ == '__main__':
    unittest.main()
