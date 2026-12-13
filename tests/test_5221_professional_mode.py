import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HTML = (ROOT / 'public/index.html').read_text(encoding='utf-8')
WORKSPACE = (ROOT / 'public/prime-workspace.js').read_text(encoding='utf-8')

class ProfessionalMode5221Tests(unittest.TestCase):
    def test_voice_activation_uses_owner_verification_without_opening_command_center(self):
        self.assertIn("aetherSetProfessionalMode?.(true, { deferMusic:true })", WORKSPACE)
        self.assertIn("window.aetherPrimeIsOwner?.()", HTML)
        self.assertIn("window.aetherEnsurePrimeAccess?.()", HTML)
        self.assertNotIn("const opened = await openConsole()", HTML)

    def test_music_starts_after_voice_acknowledgement(self):
        self.assertIn("aetherProfessionalMusicIsPending", HTML)
        self.assertIn("aetherStartProfessionalMusic", HTML)
        self.assertIn("speak(assistantText,enabled,completion)", HTML)
        self.assertIn("autoplay=1", HTML)

    def test_random_official_tracks_are_kept_and_not_spoken(self):
        self.assertIn("crypto.getRandomValues(bits)", HTML)
        self.assertIn("5SXsXjVJCWeJuf7FHvgBYR", HTML)
        self.assertIn("08mG3Y1vljYA6bvDt4Wqkj", HTML)
        self.assertIn("Modalità professionista attivata.", HTML)

    def test_player_lives_outside_modal_and_survives_modal_close(self):
        self.assertIn("dock.append(head,host,note);document.body.appendChild(dock)", HTML)
        self.assertIn("function closeConsole(){ $('ownerPrimeModal')?.classList.remove('open'); }", HTML)
        self.assertNotIn("if(professionalTrackChosen) void setProfessionalMode(false)", HTML)

    def test_explicit_exit_and_emergency_stop_remove_music(self):
        self.assertIn("$('primeProPlayerHost').replaceChildren()", HTML)
        self.assertIn("professional-mode-stop", HTML)
        self.assertIn("function primeEmergencyStop()", HTML)

    def test_global_steampunk_theme_and_red_scanline_are_present(self):
        self.assertIn("body.prime-pro-active", HTML)
        self.assertIn("prime-pro-sweep", HTML)
        self.assertIn("#f0443a", HTML)
        self.assertIn("JARVIS PRIME · MODALITÀ PROFESSIONISTA ATTIVATA", HTML)

if __name__ == '__main__':
    unittest.main()
