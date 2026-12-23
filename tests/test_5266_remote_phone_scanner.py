from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class RemotePhoneScanner5266Tests(unittest.TestCase):
    def setUp(self):
        self.html = (ROOT / 'index.html').read_text(encoding='utf-8')
        self.phone = (ROOT / 'phone-camera.html').read_text(encoding='utf-8')
        self.api = (ROOT / 'functions/api/owner/remote-camera.js').read_text(encoding='utf-8')
        self.migration = (ROOT / 'migrations/0006_remote_camera.sql').read_text(encoding='utf-8')

    def test_phone_page_is_publicly_mirrored(self):
        self.assertEqual(self.phone, (ROOT / 'public/phone-camera.html').read_text(encoding='utf-8'))

    def test_pairing_uses_one_time_code_and_phone_capability_token(self):
        self.assertIn("action === 'join'", self.api)
        self.assertIn('pair_code_hash=NULL,phone_token_hash=?', self.api)
        self.assertIn('X-Remote-Camera-Token', self.api)
        self.assertIn('phone-status', self.api)
        self.assertIn('navigator.mediaDevices.getUserMedia', self.phone)
        self.assertIn("action:'frame'", self.phone)

    def test_remote_phone_images_are_on_demand_and_compressed(self):
        self.assertIn('SCATTA E INVIA', self.phone)
        self.assertIn('SCANSIONE AUTOMATICA', self.phone)
        self.assertIn('220000', self.phone)
        self.assertIn('250000', self.phone)
        self.assertIn('frame_data_url=NULL', self.api)
        self.assertIn('frame_data_url', self.migration)

    def test_remote_still_uses_separate_overlay_and_ai_snapshot_source(self):
        self.assertIn('drawRemotePhoneDetections(img,detections)', self.html)
        self.assertNotIn('drawVisionPredictions(img,detections)', self.html)
        self.assertIn('captureVisionSnapshot(lastRemotePhoneImageEl', self.html)
        self.assertIn('else if(cameraStream&&', self.html)

    def test_video_recording_analysis_samples_multiple_frames(self):
        self.assertIn('async function analyzeVisionRecording()', self.html)
        self.assertIn('const targetStep=1.5', self.html)
        self.assertIn('await seekVideoTo(video,time)', self.html)

    def test_remote_phone_scanner_is_documented_as_cloudflare_d1_feature(self):
        self.assertIn('AETHER_DB', self.api)
        self.assertIn('prime_remote_camera_sessions', self.migration)

if __name__ == '__main__':
    unittest.main()
