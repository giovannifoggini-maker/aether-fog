from pathlib import Path
import unittest
ROOT = Path(__file__).resolve().parents[1]
HTML = (ROOT / "index.html").read_text(encoding="utf-8")

class FullUiRedesignTests(unittest.TestCase):
    def test_pure_black_background_overrides_old_backdrops(self):
        self.assertIn("body:before,body:after{display:none!important;content:none!important}", HTML)
        self.assertIn("html,body{background:#000!important;background-image:none!important", HTML)

    def test_boot_and_main_reactor_are_canvas_only(self):
        self.assertIn('<canvas id="bootCore" aria-hidden="true"></canvas>', HTML)
        self.assertIn('<canvas id="core" aria-hidden="true"></canvas>', HTML)
        self.assertNotIn("jarvis-reactor-reference.png", HTML)
        self.assertNotIn("reactorReference", HTML)
        self.assertNotIn('class="boot-reactor-reference"', HTML)

    def test_main_canvas_draws_dense_sphere_and_orbital_strings(self):
        self.assertIn('reactorParticles=Array.from', HTML)
        self.assertIn('reactorInnerParticles=Array.from', HTML)
        self.assertIn('reactorFilaments=Array.from', HTML)
        self.assertIn('function drawString(', HTML)
        self.assertIn('Eight soft orbital strings wrap the spherical body', HTML)
        self.assertIn('Dense spherical skin', HTML)
        self.assertIn('ctx.arc(0,0,Math.max(1.3,scale*.009)', HTML)

    def test_no_stale_duplicate_draw_loop_overwrites_main_reactor(self):
        self.assertNotIn('t+=.009+(audioLevel*.018)', HTML)
        self.assertNotIn('p.angle+t*p.speed', HTML)
        self.assertNotIn('barEls.forEach((bar,i)=>{const v=audioData?audioData[Math.min(audioData.length-1,Math.floor(i/audioData.length*audioData.length*2))]/255', HTML[HTML.find('// ---------------- AETHER MEDIA PLAYER'):])

    def test_voice_settings_are_collapsed_not_cluttering_main_screen(self):
        self.assertIn('<details class="advanced-panel" id="voiceSettings"><summary>IMPOSTAZIONI VOCE E RISPOSTE</summary>', HTML)
        self.assertIn('<div class="focus-row" aria-label="Impostazioni di concentrazione e voce">', HTML)

    def test_no_old_floor_grid_is_visible(self):
        self.assertIn('.corner{display:none!important}', HTML)
        self.assertIn('body:before,body:after{display:none!important;content:none!important}', HTML)

    def test_install_bat_creates_venv_and_desktop_shortcut(self):
        install = (ROOT / 'INSTALLA.bat').read_text(encoding='utf-8')
        start = (ROOT / 'start.bat').read_text(encoding='utf-8')
        self.assertIn(' -m venv ', install)
        self.assertNotIn('requirements-voice.txt', install)
        self.assertIn('Nessun componente vocale aggiuntivo', install)
        self.assertIn('CreateShortcut', install)
        self.assertIn('winget install 9NQ7512CXL7T', install)
        self.assertIn('pymanager install 3.13', install)
        self.assertIn('pymanager exec -V:3.13 -m venv', install)
        self.assertIn('.venv\\Scripts\\python.exe', start)

    def test_smooth_amber_renderer_is_lightweight(self):
        self.assertIn("mobile?180:(lowPower?420:760)", HTML)
        self.assertIn("mobile?82:(lowPower?150:280)", HTML)
        self.assertIn("length:liteMode?4:(balancedMode?6:(reducedMotion||mobile?5:8))", HTML)
        self.assertIn("const steps=renderMode==='lite'?30:(renderMode==='balanced'?44:(mobileRenderMode?52:88))", HTML)
        self.assertIn("mobileRenderMode&&frameTime-lastMobileFrame<33", HTML)
        self.assertIn("dpr=Math.min(window.devicePixelRatio||1,dprLimit)", HTML)
        self.assertIn("ctx.globalCompositeOperation='source-over'", HTML)
        self.assertIn("rotation={cy:Math.cos(yaw),sy:Math.sin(yaw),cp:Math.cos(pitch),sp:Math.sin(pitch)}", HTML)
        self.assertIn("function drawString(f,scale,seconds,rgb,audio,rotation)", HTML)
        self.assertIn("drawString(f,scale,t,rgb,audioLevel,rotation)", HTML)
        self.assertIn("aether-5-9-4-smooth-amber-performance", HTML)
        self.assertNotIn("ctx.shadowBlur=10+audio*9", HTML)
        self.assertNotIn("ctx.shadowBlur=16+audioLevel*16", HTML)

if __name__ == "__main__":
    unittest.main()
