from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class FogLabVoiceModuleIntegrationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.workspace = (ROOT / 'prime-workspace.js').read_text(encoding='utf-8')
        cls.index = (ROOT / 'index.html').read_text(encoding='utf-8')

    def test_micro_lab_renderer_and_voice_api_are_real(self):
        self.assertIn("else if (id === 'fog-micro-lab') await renderMicroLab(body);", self.workspace)
        for method in ('create:createProject', 'save:saveProject', 'preflight', 'generate:generateCode', 'explain:explainCode', 'addFile:addProjectFile', 'loadByName:loadProjectByName', 'list:async'):
            self.assertIn(method, self.workspace)

    def test_micro_lab_voice_commands_are_dispatched_before_chat_fallback(self):
        for phrase in ('state.microLab.generate(description)', 'state.microLab.preflight()', 'state.microLab.save()', 'state.research.save()'):
            self.assertIn(phrase, self.workspace)
        self.assertIn("const professionalToolIntent = window.JarvisPrimeWorkspace?.isPrimeVoiceIntent?.(text) === true", self.index)
        self.assertIn('window.JarvisPrimeWorkspace.handleVoiceCommand(text)', self.index)

    def test_micro_lab_persists_and_restores_last_project(self):
        self.assertIn("const MICRO_ACTIVE_PROJECT_KEY = 'foglabs.microLab.activeProject.v1'", self.workspace)
        self.assertIn('localStorage.setItem(MICRO_ACTIVE_PROJECT_KEY,project.id)', self.workspace)
        self.assertIn('status.textContent=\'PROGETTO RIPRISTINATO', self.workspace)

    def test_research_voice_commands_use_web_sources_and_ai_synthesis(self):
        self.assertIn("fetch('/api/research'", self.workspace)
        self.assertIn('state.research={search:runResearch,save:saveResearchReport,last:()=>state.lastResearchReport}', self.workspace)
        self.assertIn('Fonti:', self.workspace)
        self.assertIn('saveResearchReport', self.workspace)

    def test_circuit_voice_commands_call_real_calculators(self):
        self.assertIn('state.circuits.runDivider({v:n[0],r1:n[1],r2:n[2]})', self.workspace)
        self.assertIn('state.circuits.runRC({r:n[0],c:n[1],v:n[2]})', self.workspace)

    def test_voice_router_accepts_aether_prefix_without_changing_wake_word(self):
        self.assertIn("replace(/^(?:aether|jarvis)[, :.!-]*\\s*/i,'')", self.workspace)
        self.assertIn('const directPatterns=[', self.workspace)

if __name__ == '__main__':
    unittest.main()
