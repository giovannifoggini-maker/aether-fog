from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
FW = ROOT / "firmware" / "FOGLABS_T_EMBED_OS"

class TEmbedBinBuilderTests(unittest.TestCase):
    def test_builder_exists_and_builds_before_packaging(self):
        bat = (ROOT / "GENERA-BIN-JARVIS-MINI.bat").read_text(encoding="utf-8")
        self.assertIn("platformio run", bat)
        self.assertIn("jarvis_mini_tembed", bat)
        self.assertIn("package_tembed_firmware.py", bat)
        self.assertLess(bat.index("platformio run"), bat.index("package_tembed_firmware.py"))
        self.assertIn("JARVIS-MINI-T-EMBED-BASE-full-flash.bin", bat)

    def test_board_profile_matches_base_tembed_documented_memory(self):
        ini = (FW / "platformio.ini").read_text(encoding="utf-8")
        self.assertIn("board_build.flash_size = 16MB", ini)
        self.assertIn("board_build.f_cpu = 240000000L", ini)
        self.assertIn("board_build.arduino.memory_type = qio_opi", ini)
        self.assertIn("-DARDUINO_USB_MODE=1", ini)
        self.assertIn("-DARDUINO_USB_CDC_ON_BOOT=1", ini)

    def test_readme_does_not_claim_voice_features(self):
        readme = (ROOT / "README-JARVIS-MINI-BIN.txt").read_text(encoding="utf-8")
        self.assertIn("NON implementa ancora", readme)
        self.assertIn("T-Embed BASE", readme)
        self.assertIn("CC1101", readme)

if __name__ == "__main__":
    unittest.main()
