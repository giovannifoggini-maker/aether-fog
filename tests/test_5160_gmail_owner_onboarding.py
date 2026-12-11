from pathlib import Path
import re
import unittest
from html.parser import HTMLParser

ROOT = Path(__file__).resolve().parents[1]

class IdParser(HTMLParser):
    def __init__(self): super().__init__(); self.ids=[]
    def handle_starttag(self, tag, attrs):
        for key,value in attrs:
            if key=='id' and value:self.ids.append(value)

class OwnerGmailOnboardingTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls): cls.html=(ROOT/'index.html').read_text(encoding='utf-8')
    def test_profile_gate_is_present_before_shell(self):
        self.assertIn('id="profileGate"',self.html)
        self.assertIn('id="profileUsername"',self.html)
        self.assertIn("if(!readProfile())openProfileGate()",self.html)
        self.assertLess(self.html.index('id="profileGate"'),self.html.index('<div class="shell">'))
    def test_owner_role_is_verified_by_server_not_local_flag(self):
        register=(ROOT/'functions/api/profile/register.js').read_text(encoding='utf-8')
        shared=(ROOT/'functions/api/_shared.js').read_text(encoding='utf-8')
        self.assertIn('FOGLABS_OWNER_CODE',register)
        self.assertIn('issueOwnerSession',register)
        self.assertIn('crypto.subtle.verify',shared)
    def test_gmail_send_is_confirmed_and_server_authenticated(self):
        self.assertIn('gmailSendWebhook',self.html)
        self.assertIn('window.confirm(\'CONFERMA INVIO GMAIL',self.html)
        send=(ROOT/'functions/api/gmail/send.js').read_text(encoding='utf-8')
        self.assertIn('verifyOwnerSession',send)
        self.assertIn('GMAIL_WEBHOOK_URL',send)
        self.assertIn('GMAIL_WEBHOOK_SECRET',send)
    def test_apps_script_has_single_recipient_and_daily_limit(self):
        script=(ROOT/'integrations/google-apps-script/Code.gs').read_text(encoding='utf-8')
        self.assertIn('GmailApp.sendEmail(to, subject, body',script)
        self.assertIn('dailyCount >= 12',script)
        self.assertNotIn('cc:',script.lower())
        self.assertNotIn('bcc:',script.lower())
    def test_mail_voice_intent_only_opens_draft_not_sending(self):
        match=re.search(r"if\(/\\b\(\?:scrivi",self.html)
        self.assertIn('manda|invia',self.html)
        self.assertIn('Non invierò nulla senza conferma.',self.html)

if __name__=='__main__':
    import re
    unittest.main()
