import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

class ViewerOwnerTicket5184Tests(unittest.TestCase):
    def read(self, rel):
        return (ROOT / rel).read_text(encoding='utf-8')

    def test_owner_viewer_ticket_endpoint_issues_and_validates_ticket(self):
        api = self.read('functions/api/owner/viewer-ticket.js')
        self.assertIn('verifyOwnerSession', api)
        self.assertIn('issueOwnerViewerTicket', api)
        self.assertIn('verifyOwnerViewerTicket', api)
        self.assertIn('onRequestPost', api)
        self.assertIn('const raw = await request.text()', api)
        self.assertIn('if (raw.trim()) body = JSON.parse(raw)', api)

    def test_viewer_ticket_is_short_lived_and_purpose_bound(self):
        shared = self.read('functions/api/_shared.js')
        self.assertIn("purpose: 'viewer3d'", shared)
        self.assertIn('issuedAt + 120', shared)
        self.assertIn('payload.purpose !== \'viewer3d\'', shared)

    def test_viewer_no_longer_depends_on_local_storage_profile(self):
        for rel in ('viewer3d.html', 'public/viewer3d.html', 'viewer3d-auth.js', 'public/viewer3d-auth.js'):
            self.assertNotIn("localStorage.getItem('foglabs.jarvis.profile.v1')", self.read(rel))
        auth = self.read('public/viewer3d-auth.js')
        self.assertIn("fetch('/api/owner/viewer-ticket'", auth)
        self.assertIn("history.replaceState", auth)
        self.assertIn("location.hash", auth)

    def test_command_center_mints_ticket_before_opening_viewer(self):
        for rel in ('index.html', 'public/index.html'):
            page = self.read(rel)
            self.assertIn("'three-d':{label:'APRI 3D VIEWER',viewerTicket:true}", page)
            self.assertIn("authFetch('/api/owner/viewer-ticket',{method:'POST'})", page)
            self.assertIn("'/viewer3d.html#ticket='", page)

    def test_viewer_assets_are_published_and_not_cached(self):
        self.assertEqual(self.read('viewer3d.html'), self.read('public/viewer3d.html'))
        self.assertEqual(self.read('viewer3d-auth.js'), self.read('public/viewer3d-auth.js'))
        headers = self.read('public/_headers')
        self.assertIn('/viewer3d.html', headers)
        self.assertIn('/viewer3d-auth.js', headers)
        self.assertIn('Cache-Control: no-store', headers)

if __name__ == '__main__':
    unittest.main()
