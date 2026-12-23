from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class ScanAndViewer5210Tests(unittest.TestCase):
    def read(self, rel):
        return (ROOT / rel).read_text(encoding='utf-8')

    def test_three_d_viewer_has_manual_owner_ticket_button(self):
        html = self.read('index.html')
        self.assertIn("'three-d':{label:'APRI 3D VIEWER',viewerTicket:true}", html)
        self.assertIn('else if(action?.viewerTicket)', html)
        self.assertIn('openPrimeModule(module.id)', html)
        self.assertIn("authFetch('/api/owner/viewer-ticket',{method:'POST'})", html)

    def test_viewer_keeps_owner_gate_and_has_working_controls(self):
        viewer = self.read('viewer3d.html')
        auth = self.read('viewer3d-auth.js')
        for action in ('home','grid','axes','wire','rotate','info','shot','full'):
            self.assertIn(f'data-action="{action}"', viewer)
            self.assertIn(f"action==='{action}'", viewer)
        self.assertIn('window.__viewerOwnerReady', viewer)
        self.assertIn("fetch('/api/owner/viewer-ticket'", auth)
        self.assertIn("document.body.classList.add('owner-viewer-ready')", auth)

    def test_workshop_modules_are_present_in_server_catalog_and_renderers(self):
        manifest = self.read('functions/api/owner/manifest.js')
        js = self.read('prime-workspace.js')
        ids = {
            'scanner': 'renderScanner',
            'qr-lab': 'renderQrLab',
            'image-lab': 'renderImageLab',
            'pdf-lab': 'renderPdfLab',
            'calc-lab': 'renderConverter',
        }
        for module_id, renderer in ids.items():
            self.assertIn(f"id: '{module_id}'", manifest)
            self.assertIn(renderer, js)
            self.assertIn(f"else if (id === '{module_id}')", js)

    def test_scan_lab_exposes_camera_ocr_and_pdf_export(self):
        js = self.read('prime-workspace.js')
        self.assertIn('navigator.mediaDevices?.getUserMedia', js)
        self.assertIn("loadScriptOnce('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js', 'Tesseract')", js)
        self.assertIn("createWorker('ita', 1", js)
        self.assertIn('async function exportPDF()', js)
        self.assertIn('async function saveOCR()', js)

    def test_qr_lab_has_local_decoder_and_safe_explicit_link_open(self):
        js = self.read('prime-workspace.js')
        self.assertIn("https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js", js)
        self.assertIn('BarcodeDetector.getSupportedFormats()', js)
        self.assertIn("/^https?:\\/\\//i.test(lastText)", js)
        self.assertIn('location.assign(lastText)', js)

    def test_image_pdf_and_converter_actions_are_wired(self):
        js = self.read('prime-workspace.js')
        for part in ('rotateImage','mirrorImage','exportImage','mergePdfs','extractPages'):
            self.assertIn(part, js)
        self.assertIn("'image/webp'", js)
        self.assertIn("'application/pdf'", js)
        self.assertIn("'Area'", js)
        self.assertIn("'m/s':1", js)

    def test_voice_commands_include_scanner_and_document_tools(self):
        js = self.read('prime-workspace.js')
        html = self.read('index.html')
        phrases = ('(?:scansiona|scannerizza|acquisisci) (?:il )?(?:documento|foglio|pagina)',
                   '(?:esegui|avvia) ocr','esporta scansione','(?:salva|archivia) (?:il )?testo ocr',
                   'copia (?:il )?risultato qr','(?:ruota|gira) (?:l[’\']?immagine|immagine)',
                   'unisci pdf','estrai pagine')
        for phrase in phrases:
            self.assertIn(phrase, js)
        for phrase in ('scansiona (?:il )?(?:documento|foglio|pagina|qr|codice)', 'esegui ocr', 'esporta scansione', 'salva (?:il )?testo ocr', 'unisci pdf', 'estrai pagine'):
            self.assertIn(phrase, html)
        self.assertIn('window.JarvisPrimeWorkspace.handleVoiceCommand', html)

    def test_workspace_assets_are_identical_between_root_and_public(self):
        for name in ('index.html','prime-workspace.js','viewer3d.html','viewer3d-auth.js','sw.js'):
            self.assertEqual(self.read(name), self.read('public/' + name), name)

    def test_prime_workspace_uses_role_scoped_sessions_and_viewer_stays_owner_only(self):
        api = self.read('functions/api/owner/manifest.js')
        self.assertIn('verifyPrimeSession', api)
        self.assertIn("'three-d'", api)
        self.assertIn('isSameOriginRequest', api)
        workspace = self.read('functions/api/owner/workspace.js')
        self.assertIn('verifyPrimeSession', workspace)
        viewer = self.read('functions/api/owner/viewer-ticket.js')
        self.assertIn('verifyOwnerSession', viewer)

if __name__ == '__main__':
    unittest.main()
