from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]


class FogLabXrayRemoteVideo5274Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = (ROOT / 'index.html').read_text(encoding='utf-8')
        cls.workspace = (ROOT / 'prime-workspace.js').read_text(encoding='utf-8')
        cls.phone = (ROOT / 'phone-camera.html').read_text(encoding='utf-8')
        cls.api = (ROOT / 'functions/api/owner/remote-camera.js').read_text(encoding='utf-8')
        cls.migration = (ROOT / 'migrations/0007_remote_video_review.sql').read_text(encoding='utf-8')

    def test_phone_has_every_live_buffer_element_referenced_by_script(self):
        for element_id in ('liveBuffer', 'recordingPill', 'bufferCount', 'retainedClips'):
            self.assertIn(f'id="{element_id}"', self.phone)
            self.assertIn("$('%s')" % element_id, self.phone)

    def test_recording_is_explicit_visible_and_video_only(self):
        self.assertIn('ATTIVA LIVE BUFFER', self.phone)
        self.assertIn('VIDEO ONLY · AUDIO OFF', self.phone)
        self.assertIn('audio:false', self.phone)
        self.assertIn("wakeLock.request('screen')", self.phone)
        self.assertIn('REC è sempre visibile', self.phone)

    def test_video_mime_is_normalized_and_oversize_is_retained_uncertain(self):
        self.assertIn("const mime=(blob.type||'video/webm').split(';')[0].toLowerCase()", self.phone)
        self.assertIn("retainClip(item,'uncertain'", self.phone)
        self.assertIn('videoQueue.length>=MAX_QUEUE', self.phone)
        self.assertIn('serverPendingClientId&&videoQueue[0]?.clientId===serverPendingClientId', self.phone)
        self.assertIn('REC IN PAUSA', self.phone)

    def test_d1_video_review_contract_has_mime_and_ack_columns(self):
        for field in ('frame_mime_type', 'frame_client_id', 'review_seq', 'review_client_id', 'review_status', 'review_summary', 'reviewed_at_ms'):
            self.assertIn(field, self.migration)
            self.assertIn(field, self.api)
        self.assertIn("action === 'review'", self.api)
        self.assertIn('MAX_VIDEO_CHARS', self.api)

    def test_video_analysis_is_owner_controlled_and_uncertain_is_safe(self):
        self.assertIn('id="remotePhoneAutoReview"', self.html)
        self.assertIn("outcome='uncertain'", self.html)
        self.assertIn("outcome==='important'", self.html)
        self.assertIn('discard solo se i fotogrammi sono statici', self.html)

    def test_fog_xray_is_in_the_fog_lab_workspace_and_explains_estimation(self):
        self.assertIn("open('foglab-xray',{surface:'foglab'})", self.workspace)
        self.assertIn('OSCILLOSCOPE VIEW', self.workspace)
        self.assertIn('quote delle parti derivano da rapporti stimati', self.workspace)
        self.assertIn('non sono misure fisiche verificate', self.workspace)
        self.assertIn("labType:'exploded'", self.workspace)

    def test_public_phone_page_is_synchronized(self):
        self.assertEqual(self.phone, (ROOT / 'public/phone-camera.html').read_text(encoding='utf-8'))


if __name__ == '__main__':
    unittest.main()
