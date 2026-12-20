from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class Release5261CameraAndCadTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = (ROOT / "index.html").read_text(encoding="utf-8")
        cls.public_html = (ROOT / "public/index.html").read_text(encoding="utf-8")
        cls.workspace = (ROOT / "prime-workspace.js").read_text(encoding="utf-8")
        cls.public_workspace = (ROOT / "public/prime-workspace.js").read_text(encoding="utf-8")

    def test_camera_activation_speaks_only_a_short_confirmation(self):
        start = self.html.index("// Background gesture camera:")
        end = self.html.index("if(/\\b(?:apri|mostra)\\s+(?:la\\s+)?(?:webcam", start)
        block = self.html[start:end]
        self.assertIn("actionReply(text,'Videocamera attivata.')", block)
        self.assertNotIn("Dica \"Jarvis, spegni la camera\"", block)
        self.assertNotIn("Dica 'Jarvis, spegni la camera'", block)

    def test_hand_landmarks_are_dispatched_locally_to_prime(self):
        self.assertIn("jarvis:hand-landmarks", self.html)
        self.assertIn("hands:lastHandLandmarks", self.html)
        self.assertIn("cameraActive:!!cameraStream", self.html)
        self.assertIn("window.__jarvisCameraActive=true", self.html)
        self.assertIn("window.__jarvisCameraActive=false", self.html)

    def test_cad_has_pinched_drag_open_palm_rotation_and_two_hand_scale(self):
        self.assertIn("CONTROLLO MANI", self.workspace)
        self.assertIn("cadHandPinch(hand)", self.workspace)
        self.assertIn("handMode='move'", self.workspace)
        self.assertIn("handMode='rotate'", self.workspace)
        self.assertIn("handMode='scale'", self.workspace)
        self.assertIn("DUE MANI APERTE = SCALA", self.workspace)
        self.assertIn("window.addEventListener('jarvis:hand-landmarks'", self.workspace)
        self.assertIn("window.removeEventListener('jarvis:hand-landmarks'", self.workspace)

    def test_cad_camera_framing_uses_bounding_sphere_and_aspect_ratio(self):
        start = self.workspace.index("function frameScene()")
        end = self.workspace.index("function toggleGrid()", start)
        block = self.workspace[start:end]
        self.assertIn("getBoundingSphere", block)
        self.assertIn("horizontalFov", block)
        self.assertIn("limitingFov", block)
        self.assertIn("controls.target.copy(center)", block)

    def test_cad_hand_control_disables_background_page_swipe(self):
        self.assertIn("window.__jarvisCadHandControlActive===true", self.html)
        self.assertIn("window.__jarvisCadHandControlActive=!!(cameraLive&&handControlEnabled)", self.workspace)

    def test_public_build_copies_match(self):
        self.assertEqual(self.html, self.public_html)
        self.assertEqual(self.workspace, self.public_workspace)
        self.assertIn("5.26.5", (ROOT / "sw.js").read_text(encoding="utf-8"))

if __name__ == "__main__":
    unittest.main()
