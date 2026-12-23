from pathlib import Path
import json
import unittest

ROOT = Path(__file__).resolve().parents[1]


class FogLab5275RepairTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.api = (ROOT / 'functions/api/owner/remote-camera.js').read_text(encoding='utf-8')
        cls.vision = (ROOT / 'functions/api/ai/vision.js').read_text(encoding='utf-8')
        cls.models = (ROOT / 'functions/api/ai/vision-models.js').read_text(encoding='utf-8')
        cls.workspace = (ROOT / 'prime-workspace.js').read_text(encoding='utf-8')
        cls.install = (ROOT / 'INSTALLA-5.27.5-FOGLAB-D1-XRAY-REPAIR.md').read_text(encoding='utf-8')

    def test_remote_camera_repairs_missing_review_columns_idempotently(self):
        self.assertIn('PRAGMA table_info(prime_remote_camera_sessions)', self.api)
        self.assertIn('ALTER TABLE prime_remote_camera_sessions ADD COLUMN', self.api)
        for column in ('frame_mime_type', 'frame_client_id', 'review_seq', 'review_client_id', 'review_status', 'review_summary', 'reviewed_at_ms'):
            self.assertIn("['%s'," % column, self.api)
        self.assertIn('columns.has(name)', self.api)
        self.assertIn('another request may have added the same column', self.api.lower())
        self.assertIn("const phoneRow = await findPhoneSession(env.AETHER_DB, sessionId, phoneToken)", self.api)
        self.assertLess(self.api.index('if (!phoneRow)'), self.api.index('await ensureRemoteReviewSchema(env.AETHER_DB)'))

    def test_vision_model_catalog_exposes_image_json_and_token_capabilities(self):
        self.assertIn("model.architecture.input_modalities.includes('image')", self.models)
        self.assertIn("model.supported_parameters.includes('response_format')", self.models)
        self.assertIn('max_tokens:Number(model.top_provider?.max_completion_tokens || 0)', self.models)
        self.assertIn('.filter(model => model.id)', self.models)
        self.assertNotIn('.filter(model => model.id && model.workers > 0)', self.models)

    def test_vision_endpoint_passes_optional_json_format_and_token_budget(self):
        self.assertIn("data.response_format?.type==='json_object'", self.vision)
        self.assertIn('max_tokens:maxTokens', self.vision)
        self.assertIn('response_format:responseFormat', self.vision)

    def test_xray_uses_absolute_three_urls_and_fallback_renderer(self):
        self.assertIn("https://cdn.jsdelivr.net/npm/three@0.170.0/", self.workspace)
        self.assertIn('drawSchematicFallback(data,error)', self.workspace)
        self.assertIn('FOG XRAY / SCHEMA TECNICO', self.workspace)
        self.assertIn('extractJsonObject(result.content)', self.workspace)
        self.assertIn("payload.response_format={type:'json_object'}", self.workspace)
        self.assertIn("activeId==='aihorde'&&activeProfile.api_key?activeProfile:connectedProfile", self.workspace)
        self.assertIn('for(let attempt=0;attempt<2&&!analysisCandidate;attempt++)', self.workspace)

    def test_upgrade_does_not_require_rerunning_0007(self):
        self.assertIn('Non rieseguire `migrations/0007_remote_video_review.sql`', self.install)
        self.assertIn('aggiunge le colonne mancanti', self.install)

    def test_pages_assets_are_synchronized(self):
        for name in ('index.html','prime-workspace.js','phone-camera.html','sw.js','manifest.webmanifest'):
            self.assertEqual((ROOT/name).read_bytes(), (ROOT/'public'/name).read_bytes(), name)

    def test_release_metadata(self):
        pkg=json.loads((ROOT/'package.json').read_text(encoding='utf-8'))
        manifest=json.loads((ROOT/'manifest.webmanifest').read_text(encoding='utf-8'))
        self.assertTrue(pkg['version'].startswith('5.29.'))
        self.assertEqual(pkg['version'],manifest['version'])


if __name__ == '__main__':
    unittest.main()
