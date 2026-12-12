from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class GoogleChatOwnerSecurityTests(unittest.TestCase):
    def test_reserved_owner_requires_private_claim(self):
        source=(ROOT/'functions/api/profile/register.js').read_text(encoding='utf-8')
        self.assertIn('FOGLABS_OWNER_CLAIM_SECRET',source)
        self.assertIn('constantTimeEqual(claimSecret, configuredClaim)',source)
        self.assertIn('if (isReservedOwner && !isOwner)',source)

    def test_chat_endpoint_is_server_authenticated_and_owner_only(self):
        send=(ROOT/'functions/api/google-chat/send.js').read_text(encoding='utf-8')
        status=(ROOT/'functions/api/google-chat/status.js').read_text(encoding='utf-8')
        for source in (send,status):
            self.assertIn('verifyOwnerSession',source)
            self.assertIn('GOOGLE_CHAT_WEBHOOK_URL',source)
        self.assertIn('GOOGLE_CHAT_WEBHOOK_URL',send)
        self.assertIn('const report = data?.report',send)
        self.assertIn('const report = data?.report',send)
        self.assertIn('data?.message',send)
        self.assertIn("kind = 'free_message'",send)

    def test_ui_requires_explicit_confirmation(self):
        html=(ROOT/'index.html').read_text(encoding='utf-8')
        self.assertIn('googleChatBtn',html)
        self.assertIn('window.confirm(',html)
        self.assertIn('aetherSendAnalysisReport',html)
        self.assertIn('googleChatReportPreview',html)
        self.assertIn('ownerClaimSecret',html)

if __name__ == '__main__':
    unittest.main()
