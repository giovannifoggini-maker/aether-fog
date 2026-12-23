from pathlib import Path
import unittest
ROOT = Path(__file__).resolve().parents[1]
class Release5262PersistentCameraTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html=(ROOT/'index.html').read_text(encoding='utf-8')
        cls.public=(ROOT/'public/index.html').read_text(encoding='utf-8')
        cls.viewer=(ROOT/'viewer3d.html').read_text(encoding='utf-8')
        cls.public_viewer=(ROOT/'public/viewer3d.html').read_text(encoding='utf-8')
    def test_camera_ack_is_echo_suppressed(self):
        self.assertIn('recognitionIgnoreUntil=Date.now()+5200',self.html)
        self.assertIn('if(Date.now()<recognitionIgnoreUntil)continue;',self.html)
        self.assertIn("actionReply(text,'Videocamera attivata.')",self.html)
    def test_ok_hand_gesture_requires_stable_hold_and_nonempty_draft(self):
        self.assertIn("if(okSign)return 'okSign';",self.html)
        self.assertIn('now-okGestureSince<680||okGestureFrames<7',self.html)
        self.assertIn("const input=$('messageInput'),draft=String(input?.value||'').trim();",self.html)
        self.assertIn("if(!draft){if(cameraBackgroundMode)updateCameraPrivacyIndicator('GESTO OK RILEVATO · NESSUN TESTO DA INVIARE')",self.html)
        self.assertIn("form.requestSubmit()",self.html)
    def test_tracking_smoothing_and_fast_camera_loop_are_enabled(self):
        self.assertIn('function smoothHandLandmarkSets(rawHands,alpha=.88)',self.html)
        self.assertIn('const adaptiveAlpha=Math.max(.58,Math.min(.94,alpha+motion*3.2))',self.html)
        self.assertIn('smoothHandLandmarkSets(result.landmarks||[],.88)',self.html)
        self.assertIn('now-lastTrack>=trackInterval',self.html)
        self.assertIn('perf.trackInterval+Math.max(0,cameraTrackingAverageMs-48)*1.35',self.html)
        self.assertIn('frameRate:{ideal:p.fps,max:p.fps}',self.html)
    def test_3d_viewer_is_embedded_so_parent_camera_context_survives(self):
        self.assertIn('function ensurePrimeViewerShell()',self.html)
        self.assertIn("frame.src=next",self.html)
        self.assertNotIn("location.assign('/viewer3d.html#ticket='",self.html)
        self.assertIn("frame.contentWindow.postMessage(payload,location.origin)",self.html)
        self.assertIn("event.data.type!=='jarvis:hand-landmarks'",self.viewer)
        self.assertIn('function updateJarvisHandControl(payload)',self.viewer)
        self.assertIn("jarvisHandMode='move'",self.viewer)
        self.assertIn("jarvisHandMode='rotate'",self.viewer)
        self.assertIn("jarvisHandMode='scale'",self.viewer)
    def test_public_sources_match_release_sources(self):
        self.assertEqual(self.html,self.public)
        self.assertEqual(self.viewer,self.public_viewer)
        self.assertIn('5.26.9',(ROOT/'sw.js').read_text(encoding='utf-8'))
if __name__=='__main__': unittest.main()
