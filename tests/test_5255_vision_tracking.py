from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class VisionTracking5255Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = (ROOT / 'public' / 'index.html').read_text(encoding='utf-8')

    def test_tracker_controls_exist_and_are_enabled_by_default(self):
        self.assertIn('id="visionTrackHands" type="checkbox" checked', self.html)
        self.assertIn('id="visionTrackBody" type="checkbox" checked', self.html)

    def test_mediapipe_models_are_loaded_locally_in_browser(self):
        self.assertIn('@mediapipe/tasks-vision@1.4.0/vision_bundle.mjs', self.html)
        self.assertIn('HandLandmarker.createFromOptions', self.html)
        self.assertIn('PoseLandmarker.createFromOptions', self.html)
        self.assertIn('hand_landmarker.task', self.html)
        self.assertIn('pose_landmarker_lite/float16/1/pose_landmarker_lite.task', self.html)

    def test_tracker_uses_official_vision_bundle_and_does_not_wait_for_object_detector(self):
        self.assertIn('@mediapipe/tasks-vision@1.4.0/vision_bundle.mjs', self.html)
        camera_start = self.html[self.html.index('async function startCamera(options={})'):self.html.index('let visionFrame=0;', self.html.index('async function startCamera(options={})'))]
        self.assertIn('PREPARAZIONE TRACKING MANI/CORPO', camera_start)
        self.assertIn('if(backgroundObjectAnalysisEnabled){void getCocoModel()', camera_start)
        self.assertNotIn('if(previewRequested||backgroundObjectAnalysisEnabled){void getCocoModel()', camera_start)
        self.assertIn('Do not load TensorFlow/COCO-SSD just because the preview is opened.', self.html)
        self.assertNotIn('await getCocoModel()', camera_start)

    def test_landmark_topologies_and_live_overlay_are_present(self):
        self.assertIn('const HAND_CONNECTIONS=', self.html)
        self.assertIn('const POSE_CONNECTIONS=', self.html)
        self.assertIn('function updatePoseHandTracking(', self.html)
        self.assertIn('function renderVisionOverlay(', self.html)
        self.assertIn('detectForVideo(video,timestamp)', self.html)

    def test_tracking_does_not_send_camera_frames_to_server(self):
        self.assertIn('VIDEO NON INVIATO', self.html)
        self.assertIn('I punti e i collegamenti vengono elaborati sul dispositivo a frequenza adattiva', self.html)
        self.assertNotIn("fetch('/api/ai/vision-tracking'", self.html)

    def test_camera_stop_clears_tracking_state(self):
        self.assertIn('lastPoseLandmarks=[];lastHandLandmarks=[];lastHandedness=[];smoothedHandLandmarks=[];lastVisionPredictions=[];', self.html)

if __name__ == '__main__':
    unittest.main()
