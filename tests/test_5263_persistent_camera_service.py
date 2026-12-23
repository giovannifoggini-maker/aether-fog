from pathlib import Path
import unittest
ROOT=Path(__file__).resolve().parents[1]
class Release5263PersistentCameraTests(unittest.TestCase):
 @classmethod
 def setUpClass(cls): cls.html=(ROOT/'index.html').read_text(encoding='utf-8'); cls.public=(ROOT/'public/index.html').read_text(encoding='utf-8')
 def test_camera_mode_changes_reuse_the_existing_stream(self):
  self.assertIn('async function showCameraPreview()',self.html); self.assertIn('async function promoteCameraToBackground()',self.html)
  self.assertIn('const background=true;',self.html)
  self.assertIn('if(previewRequested)return showCameraPreview()',self.html)
 def test_live_tracking_reads_the_current_shared_video_source(self):
  self.assertIn('const source=activeCameraVideo||video;',self.html); self.assertIn('updatePoseHandTracking(source,timestamp)',self.html)
  self.assertIn('const shouldDetectObjects=backgroundObjectAnalysisEnabled;',self.html)
  self.assertIn('if(!document.hidden&&shouldDetectObjects&&cocoModel&&!objectBusy',self.html)
  self.assertIn('detectObjectsInSource(source,perf.objectMaxObjects,0.28,perf.objectMaxDimension)',self.html)
  self.assertIn('source.videoWidth>=160&&source.videoHeight>=120',self.html)
 def test_hand_ok_send_works_in_foreground_and_background_camera_modes(self):
  self.assertIn('if(cameraStream&&sendWithOkGesture(now,hand))return;',self.html)
  self.assertIn('now-okGestureSince<680||okGestureFrames<7',self.html)
  self.assertIn('form.requestSubmit()',self.html)
 def test_opening_and_closing_preview_does_not_stop_background_camera(self):
  self.assertIn("hideCameraPreview();renderGlobalHandOverlay(lastHandLandmarks);",self.html)
  self.assertIn("if(cameraBackgroundMode&&cameraStream)void showCameraPreview()",self.html)
  self.assertIn("const background=true;",self.html)
 def test_manual_camera_start_also_uses_persistent_background_service(self):
  self.assertIn("startCamera({background:true,facingMode:cameraFacing})",self.html)
  self.assertIn('if(cameraBackgroundMode)hideCameraPreview();else stopCamera();',self.html)
 def test_public_entrypoint_matches_root(self): self.assertEqual(self.html,self.public)
if __name__=='__main__': unittest.main()
