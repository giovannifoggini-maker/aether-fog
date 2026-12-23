from pathlib import Path
import unittest
import json

ROOT = Path(__file__).resolve().parents[1]

class AIHordeLatencyOptimizationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = (ROOT / 'index.html').read_text(encoding='utf-8')
        cls.chat = (ROOT / 'functions/api/ai/chat.js').read_text(encoding='utf-8')
        cls.catalog = (ROOT / 'functions/api/ai/horde/models.js').read_text(encoding='utf-8')
        cls.prompts = (ROOT / 'functions/api/ai/prompts.js').read_text(encoding='utf-8')

    def test_chat_uses_horde_streaming_only_for_remote_horde(self):
        self.assertIn("const useStreaming=isHorde?!isLocalAetherNode():(options.stream===true&&!mobile)", self.html)
        self.assertIn("const hordeStreamingActive=hordeActive&&!isLocalAetherNode()", self.html)
        self.assertIn("stream:hordeStreamingActive", self.html)

    def test_catalogue_is_never_on_the_request_critical_path(self):
        browser = self.html.split('async function browserCompletion(messages,options={})', 1)[1].split('function providerDisplayName()', 1)[0]
        self.assertIn('cachedHordeChatModelCatalog()', browser)
        self.assertIn('void loadHordeChatModelCatalog(false)', browser)
        self.assertNotIn('await loadHordeChatModelCatalog(false)', browser)
        self.assertIn('2600', self.html)

    def test_horde_pool_is_limited_to_five_models_and_sent_separately(self):
        self.assertIn('.slice(0,5)', self.html)
        self.assertIn('chatPayload.models = hordeModels', self.chat)
        self.assertIn('Model ID non vuoti e distinti', self.chat)
        self.assertIn('payload.models=pool', self.html)

    def test_server_rejects_empty_duplicate_or_more_than_five_model_ids(self):
        self.assertIn('submittedModels.length > 5', self.chat)
        self.assertIn('submittedModels.some(value => !value)', self.chat)
        self.assertIn('new Set(submittedModels).size !== submittedModels.length', self.chat)

    def test_model_catalogue_reports_online_workers_and_queue(self):
        self.assertIn('item?.x_horde', self.catalog)
        self.assertIn('Number(horde.workers)', self.catalog)
        self.assertIn('Number(horde.queued)', self.catalog)
        self.assertIn('item.workers > 0', self.catalog)
        self.assertIn("'Cache-Control': 'public, max-age=8, s-maxage=15'", self.catalog)

    def test_streaming_queue_comments_are_parsed_for_status(self):
        self.assertIn('queue_position=(\\d+)', self.html)
        self.assertIn('wait_time=(\\d+)', self.html)
        self.assertIn('onStatus({queuePosition:Number(queue[1]),waitSeconds:Number(queue[2])})', self.html)
        self.assertIn('ATTESA WORKER', self.html)

    def test_streaming_updates_first_token_metrics_and_keeps_metric_visible(self):
        self.assertIn('firstTokenSeconds:first', self.html)
        self.assertIn('preparationMs', self.html)
        self.assertIn('AI HORDE · ${first}s TTFT · ${elapsed}s TOT', self.html)
        self.assertIn("!hordeStreamingActive", self.html)

    def test_horde_generation_budgets_are_small_and_context_is_compact(self):
        self.assertIn('hordeDesktopBudgets={rapid:192,normal:384,focus:640,maximum:896}', self.html)
        self.assertIn('hordeMobileBudgets={rapid:160,normal:288,focus:448,maximum:640}', self.html)
        self.assertIn('slice(-3)', self.html)
        self.assertIn('system.content.slice(0,3600)', self.html)

    def test_horde_auto_retry_is_disabled_to_avoid_duplicate_queued_jobs(self):
        self.assertIn('if(genericRefusal&&!isSafetySensitiveActionRequest(message)&&!hordeActive)', self.html)

    def test_prompt_packs_are_cached_per_release_and_warmed_in_background(self):
        self.assertIn("aether.prompt-pack.5278.", self.html)
        self.assertIn("void getPromptPack('normal',false,'auto').catch(()=>{})", self.html)
        self.assertIn("'Cache-Control': 'public, max-age=300, s-maxage=1800'", self.prompts)

    def test_memory_hydration_does_not_block_chat_for_more_than_160ms(self):
        self.assertIn('Promise.race([memoryReadyPromise,new Promise(resolve=>setTimeout(resolve,160))])', self.html)
        self.assertIn('memoryHydrationTail', self.html)
        self.assertIn('if(memoryHydrationPending&&memoryReadyPromise)return memoryReadyPromise.then(()=>savePersistentMemory())', self.html)

    def test_stream_timeouts_are_long_enough_for_public_horde_queue(self):
        self.assertIn("const timeoutMs=payload.provider==='aihorde'?600000:90000", self.html)
        self.assertIn('provider === \'aihorde\' && streamRequested ? 600_000', self.chat)
        self.assertIn('entro 10 minuti', self.html)

    def test_horde_requests_suppress_separate_reasoning_payload(self):
        self.assertIn("payload.horde={include_reasoning:false", self.html)
        self.assertIn("chatPayload.horde = {", self.chat)
        self.assertIn("include_reasoning: false", self.chat)

    def test_fast_queue_mode_is_opt_in_and_explicitly_configurable(self):
        self.assertIn("HORDE_FAST_MODE_SETTING_KEY='jarvis.aihorde.fast-mode.v1'", self.html)
        self.assertIn("localStorage.getItem(HORDE_FAST_MODE_SETTING_KEY)==='1'", self.html)
        self.assertIn('id="aihordeFastMode" type="checkbox"', self.html)
        self.assertIn("availability_mode:'fail_fast'", self.html)
        self.assertIn("requestedAvailability === 'fail_fast'", self.chat)

    def test_public_model_catalog_route_is_present_and_pages_checked(self):
        self.assertTrue((ROOT / 'functions/api/ai/horde/models.js').is_file())
        checks = (ROOT / 'scripts/check-pages-build.mjs').read_text(encoding='utf-8')
        self.assertIn("'api/ai/horde/models.js'", checks)

if __name__ == '__main__':
    unittest.main()
