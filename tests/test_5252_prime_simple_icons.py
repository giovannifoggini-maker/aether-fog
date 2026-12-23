from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
INDEX = (ROOT / "index.html").read_text(encoding="utf-8")
PUBLIC_INDEX = (ROOT / "public/index.html").read_text(encoding="utf-8")
MANIFEST = (ROOT / "functions/api/owner/manifest.js").read_text(encoding="utf-8")

class PrimeSimpleIconsTests(unittest.TestCase):
    def test_prime_uses_small_local_svg_icons(self):
        self.assertIn("/assets/prime/icons/", INDEX)
        self.assertIn("prime-card-head", INDEX)
        self.assertTrue((ROOT / "assets/prime/icons/morse.svg").exists())
        self.assertTrue((ROOT / "public/assets/prime/icons/morse.svg").exists())

    def test_every_prime_manifest_module_has_its_own_svg_icon(self):
        import re
        ids = list(dict.fromkeys(re.findall(r"""id:\s*['"]([^'"]+)['"]""", MANIFEST)))
        icon_dir = ROOT / "public/assets/prime/icons/modules"
        self.assertEqual(len(ids), 151)
        for module_id in ids:
            self.assertTrue((icon_dir / f"{module_id}.svg").is_file(), module_id)
            self.assertTrue((ROOT / "assets/prime/icons/modules" / f"{module_id}.svg").is_file(), module_id)
        self.assertIn("/assets/prime/icons/modules/", INDEX)
        self.assertIn("PRIME_MODULE_ICON_VERSION='5.28.0'", INDEX)

    def test_large_generated_banner_is_removed(self):
        self.assertNotIn("prime-overview-banner", INDEX)
        self.assertNotIn("prime-overview.webp", INDEX)

    def test_morsechat_bridge_is_in_systems_devices_group(self):
        self.assertIn("id: 'morsechat', group: 'SYSTEMS & DEVICES', title: 'FOG MORSECHAT BRIDGE'", MANIFEST)
        self.assertIn("workspace: 'morsechat'", MANIFEST)

    def test_cloud_and_desktop_indexes_match(self):
        self.assertEqual(INDEX, PUBLIC_INDEX)

if __name__ == "__main__":
    unittest.main()
