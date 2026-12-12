from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
FW = ROOT / "firmware" / "FOGLABS_T_EMBED_OS"

class Release5183Tests(unittest.TestCase):
    def test_google_chat_is_outbound_webhook_only(self):
        self.assertFalse((ROOT / "functions/api/google-chat/bot.js").exists())
        self.assertTrue((ROOT / "functions/api/google-chat/send.js").exists())
        self.assertTrue((ROOT / "functions/api/google-chat/status.js").exists())

    def test_viewer_import_map_and_owner_gate_are_published(self):
        viewer = (ROOT / "public/viewer3d.html").read_text(encoding="utf-8")
        self.assertIn('type="importmap"', viewer)
        self.assertIn('"three/addons/"', viewer)
        self.assertIn('/api/owner/status', viewer)

    def test_voice_prime_navigation_uses_same_tab_after_auth(self):
        html = (ROOT / "public/index.html").read_text(encoding="utf-8")
        self.assertIn("location.assign(action.href)", html)

    def test_viewer_accepts_multi_file_gltf_obj_assets(self):
        viewer = (ROOT / "public/viewer3d.html").read_text(encoding="utf-8")
        self.assertIn('multiple accept=".glb,.gltf,.bin,.obj,.mtl', viewer)
        self.assertIn("createLocalAssetManager", viewer)
        self.assertIn("new GLTFLoader(localAssets.manager).parse", viewer)
        self.assertIn("new MTLLoader(localAssets.manager).parse", viewer)

    def test_tembed_menu_and_long_press_setup_reset(self):
        src = (FW / "src/main.cpp").read_text(encoding="utf-8")
        self.assertIn("buttonDebounceAt", src)
        self.assertIn("PRESS: OPEN NETWORK", src)
        self.assertIn('prefs.remove("ssid")', src)
        self.assertIn("buttonPressedAt) >= 2200", src)

    def test_tembed_has_safe_first_boot_wifi_provisioning(self):
        src = (FW / "src/main.cpp").read_text(encoding="utf-8")
        self.assertIn('WiFi.softAP', src)
        self.assertIn('http://192.168.4.1', src)
        self.assertIn('prefs.putString("token", token)', src)
        self.assertIn('tokenHexValid', src)

    def test_workflow_builds_real_bin_artifact(self):
        workflow = (ROOT / ".github/workflows/build-foglabs-t-embed.yml").read_text(encoding="utf-8")
        self.assertIn("package_tembed_firmware.py", workflow)
        self.assertIn("jarvis-mini-t-embed-base", workflow)
        self.assertIn("esptool==4.8.1", workflow)
        self.assertFalse((ROOT / "JARVIS-MINI-T-EMBED-BASE-full-flash.bin").exists())

if __name__ == "__main__":
    unittest.main()
