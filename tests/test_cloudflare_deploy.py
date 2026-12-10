from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"

class CloudflareGitDeployTests(unittest.TestCase):
    def test_public_assets_are_present_and_synced(self):
        names = ["index.html", "sw.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "favicon.ico", "_headers"]
        for name in names:
            with self.subTest(name=name):
                self.assertTrue((PUBLIC / name).is_file())
                self.assertEqual((ROOT / name).read_bytes(), (PUBLIC / name).read_bytes())

    def test_pages_functions_remain_at_repository_root(self):
        self.assertTrue((ROOT / "functions" / "_middleware.js").is_file())
        self.assertTrue((ROOT / "functions" / "api" / "ai" / "prompts.js").is_file())
        self.assertTrue((ROOT / "functions" / "api" / "memory.js").is_file())
        self.assertFalse((PUBLIC / "functions").exists())

    def test_cloudflare_headers_allow_same_origin_web_serial(self):
        headers = (PUBLIC / "_headers").read_text(encoding="utf-8")
        self.assertIn("serial=(self)", headers)
        self.assertIn("Content-Security-Policy", headers)
        # Hugging Face model weights redirect to current Xet/CDN hosts on hf.co.
        for host in (
            "cas-server.xethub.hf.co", "cas-server.xethub-eu.hf.co",
            "transfer.xethub.hf.co", "transfer.xethub-eu.hf.co",
            "us.aws.cdn.hf.co", "us.gcp.cdn.hf.co",
            "cdn-lfs-us-1.hf.co", "cdn-lfs-eu-1.hf.co",
        ):
            with self.subTest(host=host):
                self.assertIn(host, headers)
        self.assertIn("/index.html", headers)
        self.assertIn("/sw.js", headers)

    def test_usb_flash_is_not_tied_to_python_local_server(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        start = html.index("$('espUsbFlash').addEventListener")
        end = html.index("function ensureSignoreVocative", start)
        block = html[start:end]
        self.assertIn("navigator.serial.requestPort()", block)
        self.assertIn("window.isSecureContext", block)
        self.assertNotIn("esp32RequireLocal()", block)

    def test_deploy_guide_mentions_public_and_root_functions(self):
        guide = (ROOT / "PUBBLICA-GITHUB-CLOUDFLARE.md").read_text(encoding="utf-8")
        self.assertIn("Build output directory", guide)
        self.assertIn("`public`", guide)
        self.assertIn("`functions/`", guide)

    def test_github_actions_firmware_build_is_present(self):
        workflow = ROOT / ".github" / "workflows" / "build-foglabs-t-embed.yml"
        self.assertTrue(workflow.is_file())
        content = workflow.read_text(encoding="utf-8")
        self.assertIn("platformio", content.lower())
        self.assertIn("upload-artifact@v4", content)

if __name__ == "__main__":
    unittest.main()
