from pathlib import Path
import json
import unittest

ROOT = Path(__file__).resolve().parents[1]

class FogLab5276CameraPerformanceTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html=(ROOT/'index.html').read_text(encoding='utf-8')
        cls.phone=(ROOT/'phone-camera.html').read_text(encoding='utf-8')

    def test_camera_has_user_selectable_adaptive_profiles(self):
        for value in ('auto','eco','balanced','quality'):
            self.assertIn(f'<option value="{value}"',self.html)
        self.assertIn('CAMERA_PERFORMANCE_PROFILES',self.html)
        self.assertIn('hardwareConcurrency',self.html)
        self.assertIn('deviceMemory',self.html)
        self.assertIn('applyCameraPerformanceProfile',self.html)

    def test_object_detector_does_not_start_just_by_opening_preview(self):
        self.assertIn('Do not load TensorFlow/COCO-SSD just because the preview is opened.',self.html)
        self.assertIn('const shouldDetectObjects=backgroundObjectAnalysisEnabled;',self.html)
        self.assertNotIn("const shouldDetectObjects=!!(backgroundObjectAnalysisEnabled||$('cameraModal')?.classList.contains('open'))",self.html)

    def test_tracking_is_adaptive_and_serialized_with_object_inference(self):
        self.assertIn('perf.trackInterval+Math.max(0,cameraTrackingAverageMs-48)*1.35',self.html)
        self.assertIn('!objectBusy&&trackingEnabled',self.html)
        self.assertIn('perf.objectInterval',self.html)

    def test_reactor_is_throttled_while_camera_runs(self):
        self.assertIn('window.__jarvisCameraActive===true',self.html)
        self.assertIn('cameraFrameGap=cameraActive?(cameraLowPower?50:40):0',self.html)

    def test_phone_capture_uses_lower_resolution_framerate_bitrate_and_queue(self):
        self.assertIn('width:{ideal:640,max:640}',self.phone)
        self.assertIn('frameRate:{ideal:12,max:15}',self.phone)
        self.assertIn('videoBitsPerSecond:100000',self.phone)
        self.assertIn('const SEGMENT_MS=5000,MAX_QUEUE=4',self.phone)
        self.assertIn('statusTimer=setInterval(checkSession,2200)',self.phone)

    def test_public_assets_are_in_sync(self):
        for name in ('index.html','phone-camera.html','sw.js','manifest.webmanifest'):
            self.assertEqual((ROOT/name).read_bytes(),(ROOT/'public'/name).read_bytes(),name)

    def test_release_metadata(self):
        pkg=json.loads((ROOT/'package.json').read_text(encoding='utf-8'))
        manifest=json.loads((ROOT/'manifest.webmanifest').read_text(encoding='utf-8'))
        self.assertEqual(pkg['version'],'5.27.7')
        self.assertEqual(manifest['version'],'5.27.7')

if __name__=='__main__':
    unittest.main()
