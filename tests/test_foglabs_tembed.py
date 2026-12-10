from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
FW = ROOT / "firmware" / "FOGLABS_T_EMBED_OS"

class FogLabsTEmbedContractTests(unittest.TestCase):
    def test_platformio_target_and_memory_profile(self):
        ini = (FW / "platformio.ini").read_text(encoding="utf-8")
        self.assertIn("[env:foglabs_tembed]", ini)
        self.assertIn("board_build.flash_size = 16MB", ini)
        self.assertIn("board_build.flash_mode = qio", ini)
        self.assertIn("board_build.f_flash = 80000000L", ini)
        self.assertIn("board_build.partitions = partitions_16mb_ota.csv", ini)

    def test_display_and_led_profiles(self):
        source = (FW / "src" / "main.cpp").read_text(encoding="utf-8")
        self.assertIn("LILYGO_LGFX_USE_T_EMBED", source)
        self.assertIn("LilyGo_T_Embed display", source)
        self.assertIn("LED_DATA_PIN = 39", source)
        self.assertIn("LED_CLOCK_PIN = 40", source)
        self.assertIn("LED_COUNT = 7", source)
        self.assertIn("display.begin(1, 180)", source)
        self.assertIn("ledBrightness = (ledBrightness >= 160) ? 24", source)
        self.assertIn("ledBrightness = (ledBrightness <= 24) ? 160", source)

    def test_aether_authenticated_status_and_ota(self):
        source = (FW / "src" / "main.cpp").read_text(encoding="utf-8")
        self.assertIn('"/api/v1/status"', source)
        self.assertIn('"/api/v1/ota"', source)
        self.assertIn("X-Firmware-SHA256", source)
        self.assertIn("mbedtls_sha256_finish_ret", source)
        self.assertIn("tokenConfigured()", source)

    def test_gpio_stays_disabled(self):
        source = (FW / "src" / "main.cpp").read_text(encoding="utf-8")
        self.assertIn("handleGpioDisabled", source)
        self.assertIn('\\"gpioAllowed\\":[]', source)
        self.assertIn("403", (FW / "README.md").read_text(encoding="utf-8"))

    def test_board_variant_warning_and_build_flash_script(self):
        readme = (FW / "README.md").read_text(encoding="utf-8")
        self.assertIn("senza CC1101", readme)
        self.assertIn("BUILD-AND-FLASH.bat", readme)
        self.assertTrue((FW / "BUILD-AND-FLASH.bat").is_file())

    def test_root_one_click_tembed_flash_launcher(self):
        launcher = ROOT / "FLASH-LILYGO-T-EMBED.bat"
        self.assertTrue(launcher.is_file())
        source = launcher.read_text(encoding="utf-8")
        self.assertIn("firmware\\FOGLABS_T_EMBED_OS\\BUILD-AND-FLASH.bat", source)

    def test_aether_tembed_preset_is_present(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn("espUsbPrepareTEmbed", html)
        self.assertIn("0x8000", html)
        self.assertIn("0xe000", html)
        self.assertIn("0x10000", html)
        self.assertIn("16MB", html)

if __name__ == "__main__":
    unittest.main()
