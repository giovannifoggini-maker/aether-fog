import re
import sys
import types
import unittest
from unittest.mock import patch
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
import server
import launcher
import io
import json
import threading
import urllib.request
from unittest.mock import patch


class IdParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key == 'id' and value:
                self.ids.append(value)


class IntegrationContractTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.root = Path(server.ROOT)
        cls.html = (cls.root / 'index.html').read_text(encoding='utf-8')

    def test_expected_service_links_are_present(self):
        for url in (
            'https://web.whatsapp.com/', 'https://accounts.google.com/',
            'https://www.google.com/', 'https://mail.google.com/',
            'https://drive.google.com/', 'https://calendar.google.com/',
            'https://maps.google.com/', 'https://fogradar.pages.dev/',
        ):
            with self.subTest(url=url):
                self.assertIn(url, self.html)

    def test_required_link_radio_and_local_ai_controls_exist(self):
        parser = IdParser()
        parser.feed(self.html)
        ids = set(parser.ids)
        for item in (
            'linksBtn', 'linksModal', 'radioBtn', 'radioModal', 'radioSearchInput',
            'radioCountry', 'radioSearchBtn', 'radioResults', 'radioAudio', 'radioStop',
            'localAiModel', 'localAiLoad', 'localAiTest', 'localAiReload',
            'localAiProgressBar', 'providerStatus', 'keyStatus',
        ):
            with self.subTest(item=item):
                self.assertIn(item, ids)

    def test_voice_shortcut_and_camera_controls_are_wired(self):
        parser = IdParser()
        parser.feed(self.html)
        ids = set(parser.ids)
        for item in ('voiceQuickBtn', 'voiceSettings', 'voiceName', 'cameraStart', 'cameraSwitch', 'cameraStop', 'visionVideo'):
            with self.subTest(item=item):
                self.assertIn(item, ids)
        self.assertIn("$('voiceQuickBtn').addEventListener('click'", self.html)
        self.assertIn('window.isSecureContext', self.html)
        self.assertIn('waitForCameraFrame(video)', self.html)
        self.assertIn('async function getCocoModel()', self.html)

    def test_cloudflare_radio_routes_exist(self):
        radio = self.root / 'functions' / 'api' / 'radio'
        self.assertTrue((radio / 'search.js').exists())
        self.assertTrue((radio / 'click.js').exists())
        self.assertTrue((radio / 'stream.js').exists())
        self.assertIn("export async function onRequestGet", (radio / 'search.js').read_text(encoding='utf-8'))
        self.assertIn("export async function onRequestGet", (radio / 'click.js').read_text(encoding='utf-8'))
        self.assertIn("export async function onRequestGet", (radio / 'stream.js').read_text(encoding='utf-8'))
        self.assertIn('/api/radio/stream?uuid=', self.html)

    def test_html_ids_are_unique(self):
        parser = IdParser()
        parser.feed(self.html)
        duplicates = [key for key, count in Counter(parser.ids).items() if count > 1]
        self.assertEqual(duplicates, [])

    def test_inline_javascript_element_references_exist(self):
        parser = IdParser()
        parser.feed(self.html)
        ids = set(parser.ids)
        blocks = re.findall(r'<script(?:\s[^>]*)?>([\s\S]*?)</script>', self.html, re.I)
        refs = set()
        dynamic_markup = []
        dynamic_assignments = set()
        for block in blocks:
            refs.update(re.findall(r"\$\(['\"]([^'\"]+)['\"]\)", block))
            dynamic_markup.extend(re.findall(r"\bid\s*=\s*['\"]([^'\"]+)['\"]", block))
            dynamic_assignments.update(re.findall(r"\.id\s*=\s*['\"]([^'\"]+)['\"]", block))
        # Owner Prime controls are intentionally created only after the server
        # verifies the signed owner session; their IDs therefore live in runtime markup.
        ids.update(dynamic_markup)
        ids.update(dynamic_assignments)
        self.assertEqual(sorted(refs - ids), [])

    def test_no_old_external_ai_routes_are_present(self):
        source = (self.root / 'server.py').read_text(encoding='utf-8')
        self.assertNotIn('/api/ai/chat', source)
        self.assertNotIn('/api/ai/status', source)
        self.assertNotIn('/api/ai/translate', source)
        self.assertTrue((self.root / 'functions/api/ai/chat.js').exists())
        self.assertTrue((self.root / 'functions/api/ai/transcribe.js').exists())
        self.assertFalse((self.root / 'functions/api/ai/status.js').exists())
        self.assertFalse((self.root / 'functions/api/ai/translate.js').exists())

    def test_local_ai_download_uses_supported_pinned_models(self):
        self.assertIn('Llama-3.2-1B-Instruct-q4f32_1-MLC', self.html)
        self.assertIn('Llama-3.2-3B-Instruct-q4f32_1-MLC', self.html)
        self.assertNotIn('Qwen2.5-1.5B-Instruct-q4f16_1-MLC', self.html)
        self.assertIn("const WEBLLM_VERSION='0.2.86'", self.html)
        self.assertIn('https://esm.run/@mlc-ai/web-llm@${WEBLLM_VERSION}', self.html)
        self.assertIn('https://esm.sh/@mlc-ai/web-llm@${WEBLLM_VERSION}?bundle', self.html)
        self.assertIn('prebuiltAppConfig?.model_list', self.html)
        self.assertIn('requestCompatibleGPU', self.html)
        self.assertIn('CreateMLCEngine', self.html)
        self.assertIn('new module.MLCEngine(engineConfig)', self.html)
        self.assertIn('await engine.reload(modelId)', self.html)
        self.assertIn('createLocalAICompletion(engine,request)', self.html)
        self.assertIn('Non lo riavvio durante la conversazione', self.html)
        self.assertIn('engine.chat.completions.create', self.html)
        self.assertIn('for await(const chunk of stream)', self.html)
        self.assertIn("function providerDisplayName(){", self.html)
        self.assertIn("isCustomApiSlot(provider)", self.html)

    def test_translation_uses_the_same_local_engine(self):
        start = self.html.index('  async function translateSentence(sourceText)')
        end = self.html.index('  async function speakTranslation', start)
        translate_block = self.html[start:end]
        self.assertIn('browserCompletion(', translate_block)
        self.assertNotIn('fetch(', translate_block)
        self.assertIn("()=>startTranslation()", self.html)
        self.assertIn('Ferma traduzione', (self.root / 'README.txt').read_text(encoding='utf-8'))

    def test_system_voice_output_works_without_extra_tts_package(self):
        source = (self.root / 'server.py').read_text(encoding='utf-8')
        self.assertIn('def speak_windows_native', source)
        self.assertIn('System.Speech', source)
        self.assertIn('if parsed == "/api/tts"', source)
        self.assertIn('def windows_tts_voices', source)
        self.assertIn("'/api/tts/voices'", self.html)
        self.assertIn('if parsed == "/api/tts/stop"', source)
        self.assertNotIn('edge_tts', source.lower())
        self.assertNotIn('/api/tts/edge', source)
        self.assertNotIn('/api/tts/edge', self.html)

    def test_jarvis_black_amber_procedural_reactor_is_applied(self):
        self.assertIn('--bg:#030303', self.html)
        self.assertNotIn('jarvis-reactor-reference.png', self.html)
        self.assertNotIn('reactorReference', self.html)
        server_source = (self.root / 'server.py').read_text(encoding='utf-8')
        self.assertNotIn('jarvis-reactor-reference.png', server_source)
        self.assertIn('function drawString(', self.html)
        self.assertIn('reactorInnerParticles=Array.from', self.html)
        self.assertIn('Eight soft orbital strings wrap the spherical body', self.html)
        self.assertIn('mobile?180:(lowPower?420:760)', self.html)
        self.assertIn("const steps=renderMode==='lite'?30:(renderMode==='balanced'?44:(mobileRenderMode?52:88))", self.html)
        self.assertIn("ctx.globalCompositeOperation=\'source-over\'", self.html)
        self.assertIn('Canvas 2D', (self.root / 'README.txt').read_text(encoding='utf-8'))
        self.assertFalse((self.root / 'assets' / 'jarvis-reactor-reference.png').exists())

    def test_voice_commands_still_include_app_launching(self):
        self.assertIn('routeAssistantCommand(message,fromVoice)', self.html)
        self.assertIn('genericApp=text.match', self.html)
        self.assertIn("radar:'https://fogradar.pages.dev/'", self.html)


    def test_audio_input_and_output_controls_are_wired(self):
        html = (Path(__file__).resolve().parents[1] / 'index.html').read_text(encoding='utf-8')
        self.assertIn('id="micTest"', html)
        self.assertIn('id="inputAudioState"', html)
        self.assertIn('id="outputVolume"', html)
        self.assertIn('id="outputAudioState"', html)
        self.assertIn("getUserMedia({audio:", html)
        self.assertIn("volume:Math.round(profile.volume*100)", html)
        self.assertIn("utterance.volume=getVoiceSettings().volume", html)


    def test_no_edge_tts_code_or_endpoint_remains(self):
        source = (self.root / 'server.py').read_text(encoding='utf-8').lower()
        launcher = (self.root / 'launcher.py').read_text(encoding='utf-8').lower()
        self.assertNotIn('edge_tts', source)
        self.assertNotIn('edge-tts', launcher)
        self.assertFalse((self.root / 'requirements-voice.txt').exists())

    def test_server_build_id_is_5270(self):
        self.assertEqual(server.BUILD_ID, '5.28.0-FOGLAB-UNIFIED-DEPARTMENTS')

    def test_push_to_talk_keeps_interim_text_and_sends_to_ai(self):
        self.assertIn("captureInterim=text", self.html)
        self.assertIn("[...captureParts,captureInterim].filter(Boolean).join(' ')", self.html)
        self.assertIn("TRASCRIZIONE COMPLETATA · INVIO ALL’INTELLIGENZA", self.html)
        self.assertIn('const VOICE_END_SILENCE_MS = 1000;', self.html)
        self.assertIn('},VOICE_END_SILENCE_MS);', self.html)
        self.assertIn('voiceTranscriptText', self.html)
        self.assertIn('renderResearchSources(researchResults)', self.html)
        self.assertIn('if(!enabled)return;', self.html)
        self.assertIn('if(pausedForReply&&!manualStopPending)return;', self.html)
        self.assertIn("if(!recognitionActive&&!recognitionStarting)startRecognition()", self.html)

    def test_voice_ui_uses_real_system_browser_and_gemini_catalog_voices(self):
        self.assertIn('id="voiceName"', self.html)
        self.assertIn('browser::', self.html)
        self.assertIn('sapi::', self.html)
        self.assertIn('gemini-tts::', self.html)
        self.assertIn('GEMINI_PREBUILT_VOICES', self.html)
        self.assertIn('loadGeminiTtsVoices', self.html)
        self.assertIn('speechSynthesis', self.html)

    def test_natural_browser_voices_are_prioritized_without_voice_installation(self):
        self.assertIn('isNaturalBrowserVoice', self.html)
        self.assertIn('naturalItalian.length>0||!windowsSapiAvailable', self.html)
        self.assertIn('NATURAL / ONLINE', self.html)
        self.assertIn('voiceURI', self.html)
        self.assertIn('Microsoft Edge', (self.root / 'launcher.py').read_text(encoding='utf-8'))

    def test_wake_word_one_second_silence_transcript_and_green_reactor(self):
        self.assertIn("const match=lower.match(/\\b(?:jarvis|jervis)\\b/)", self.html)
        self.assertIn('const VOICE_END_SILENCE_MS = 1000;', self.html)
        self.assertIn('},VOICE_END_SILENCE_MS);', self.html)
        self.assertIn("currentState==='LISTENING'", self.html)
        self.assertIn("const rgb=listening?'0,255,92':'207,151,82'", self.html)
        self.assertIn('id="voiceTranscript"', self.html)
        self.assertIn('id="voiceTranscriptText"', self.html)

    def test_wake_word_starts_capture_without_spoken_delay(self):
        start = self.html.index('  function handleFinalSpeech(raw){')
        end = self.html.index('  function resetSilenceTimer(){', start)
        block = self.html[start:end]
        self.assertIn("setState('LISTENING','Parola di attivazione rilevata. La ascolto. Invio dopo un secondo di pausa.');", block)
        self.assertIn('playWakeTone();', block)
        self.assertIn('fastWakeRestartPending=true;', block)
        self.assertNotIn('recognition?.stop()', block)
        self.assertNotIn("speak('Sono in ascolto.'", block)

    def test_ordinary_questions_skip_slow_web_research_roundtrip(self):
        section = self.html[self.html.index('function parseExplicitResearchCommand(message)'):self.html.index('async function fetchResearch(message)')]
        self.assertIn('avvia\\s+ricerca', section)
        self.assertIn('let researchModeArmed=false', self.html)
        self.assertNotIn('shouldResearchMessage', self.html)
        send_section = self.html[self.html.index('async function sendToAI(message,fromVoice=false)'):self.html.index('const DEV_SPECIAL_TEXT')]
        self.assertIn('const wantsResearch=!!explicitResearchQuery', send_section)
        self.assertIn('if(wantsResearch){', send_section)

    def test_local_research_endpoint_and_sources_are_wired(self):
        self.assertIn("fetchResearch(message)", self.html)
        self.assertIn("'/api/research'", self.html)
        self.assertIn('FONTI WEB CONSULTATE', self.html)
        self.assertIn('def research_web(query: str', (self.root / 'server.py').read_text(encoding='utf-8'))
        self.assertIn('if parsed == "/api/research"', (self.root / 'server.py').read_text(encoding='utf-8'))

    def test_search_result_parser_extracts_title_url_and_snippet(self):
        parser = server._DuckDuckGoResultsParser()
        parser.feed('<a class="result__a" href="https://example.com/a">Titolo <b>ufficiale</b></a><a class="result__snippet">Estratto verificabile</a>')
        self.assertEqual(len(parser.results), 1)
        self.assertEqual(parser.results[0]['title'], 'Titolo ufficiale')
        self.assertEqual(parser.results[0]['url'], 'https://example.com/a')
        self.assertEqual(parser.results[0]['snippet'], 'Estratto verificabile')
        self.assertEqual(server._clean_search_url('//duckduckgo.com/l/?uddg=https%3A%2F%2Fexample.com%2Fx'), 'https://example.com/x')

    def test_research_web_parses_realistic_duckduckgo_html(self):
        fixture = b'<a class="result__a" href="https://example.com/research">Fonte <b>ufficiale</b></a><a class="result__snippet">Estratto che contiene un fatto verificabile.</a>'
        with patch.object(server, 'urlopen', return_value=io.BytesIO(fixture)):
            result = server.research_web('domanda di prova', 3)
        self.assertTrue(result['ok'])
        self.assertEqual(result['results'][0]['title'], 'Fonte ufficiale')
        self.assertEqual(result['results'][0]['url'], 'https://example.com/research')
        self.assertIn('fatto verificabile', result['results'][0]['snippet'])

    def test_research_http_endpoint_accepts_query_and_returns_sources(self):
        fake = {'ok': True, 'query': 'test', 'results': [{'title': 'Fonte', 'url': 'https://example.com', 'snippet': 'Estratto'}]}
        httpd = server.ThreadingHTTPServer(('127.0.0.1', 0), server.Handler)
        thread = threading.Thread(target=httpd.serve_forever, daemon=True)
        with patch.object(server, 'research_web', return_value=fake):
            thread.start()
            try:
                url = f'http://127.0.0.1:{httpd.server_port}/api/research'
                request = urllib.request.Request(url, data=json.dumps({'query': 'test', 'limit': 5}).encode(), headers={'Content-Type': 'application/json'}, method='POST')
                with urllib.request.urlopen(request, timeout=3) as response:
                    payload = json.loads(response.read().decode())
                self.assertTrue(payload['ok'])
                self.assertEqual(payload['results'][0]['url'], 'https://example.com')
            finally:
                httpd.shutdown();httpd.server_close();thread.join(timeout=2)

    def test_launcher_imports_shutil_for_chrome_lookup(self):
        # Regression for the 5.8.3 startup crash: `shutil.which` was used
        # in open_browser() without importing shutil in launcher.py.
        self.assertTrue(hasattr(launcher, "shutil"))
        self.assertTrue(callable(launcher.shutil.which))

    def test_windows_open_browser_branch_executes_edge_lookup(self):
        calls = []

        class FakeWindowsPath:
            def __init__(self, value):
                self.value = str(value)
            def __str__(self):
                return self.value
            def __truediv__(self, other):
                return FakeWindowsPath(self.value.rstrip("/") + "/" + str(other))
            def __hash__(self):
                return hash(self.value)
            def __eq__(self, other):
                return isinstance(other, FakeWindowsPath) and self.value == other.value
            def is_file(self):
                return self.value.endswith("Microsoft/Edge/Application/msedge.exe")
            @property
            def parent(self):
                return FakeWindowsPath(self.value.rsplit("/", 1)[0])
            @property
            def name(self):
                return self.value.rsplit("/", 1)[-1]

        with patch.object(launcher.os, "name", "nt"), \
             patch.object(launcher, "Path", FakeWindowsPath), \
             patch.object(launcher.shutil, "which", return_value=None), \
             patch.object(launcher.subprocess, "Popen", side_effect=lambda args, **kwargs: calls.append(args)):
            launcher.open_browser("http://127.0.0.1:8765/")

        self.assertEqual(len(calls), 1)
        self.assertTrue(str(calls[0][0]).replace("\\", "/").endswith("Microsoft/Edge/Application/msedge.exe"))
        self.assertIn("--new-window", calls[0])
        self.assertIn("http://127.0.0.1:8765/", calls[0])

    def test_edge_is_the_first_windows_browser_candidate(self):
        launcher=(self.root/'launcher.py').read_text(encoding='utf-8')
        block=launcher[launcher.index('candidates = ['):launcher.index('for browser in candidates')]
        self.assertLess(block.index('Microsoft/Edge/Application/msedge.exe'), block.index('Google/Chrome/Application/chrome.exe'))

    def test_install_scripts_do_not_install_any_voice_addons(self):
        launcher = (self.root / 'launcher.py').read_text(encoding='utf-8')
        installer = (self.root / 'INSTALLA.bat').read_text(encoding='utf-8')
        self.assertNotIn('ensure_edge_tts', launcher)
        self.assertNotIn('edge-tts', launcher.lower())
        self.assertNotIn('pip install', installer.lower())
        self.assertNotIn('requirements-voice.txt', installer)
        self.assertIn('Nessun componente vocale aggiuntivo', installer)
        self.assertNotIn('requirements-voice.txt', [p.name for p in self.root.iterdir()])

    def test_release_resets_old_slow_model_and_focus_preferences(self):
        self.assertIn("const LOCAL_AI_STORAGE_KEY='aetherLocalModel_v5151'", self.html)
        self.assertIn("localStorage.getItem('aetherFocusLevel_v582')||'normal'", self.html)
        self.assertNotIn("aetherLocalModel_v57'", self.html)
        self.assertNotIn("aetherFocusLevel_v57'", self.html)

    def test_microphone_starts_without_waiting_for_welcome_audio(self):
        start = self.html.index('  async function activate()')
        end = self.html.index('  function deactivate()', start)
        block = self.html[start:end]
        self.assertIn('if(enabled)startRecognition();', block)
        self.assertIn('void welcome.catch', block)
        self.assertNotIn('await welcome;', block)

    def test_launcher_build_id_matches_server_build_id(self):
        launcher = (self.root / 'launcher.py').read_text(encoding='utf-8')
        self.assertIn(f'BUILD_ID = "{server.BUILD_ID}"', launcher)

    def test_cloudflare_keeps_only_prompt_and_memory_functions(self):
        self.assertTrue((self.root / 'functions/api/ai/prompts.js').is_file())
        self.assertTrue((self.root / 'functions/api/memory.js').is_file())
        shared = (self.root / 'functions/api/_shared.js').read_text(encoding='utf-8')
        self.assertIn('export function cleanMemory', shared)
        middleware = (self.root / 'functions/_middleware.js').read_text(encoding='utf-8')
        self.assertIn('if (!teamDomain && !audience)', middleware)
        research = (self.root / 'functions/api/research.js').read_text(encoding='utf-8')
        self.assertIn('export async function onRequestPost', research)
        self.assertIn('parseResults(page, limit)', research)
        memory = (self.root / 'functions/api/memory.js').read_text(encoding='utf-8')
        self.assertIn('memoria condivisa configura Cloudflare Access', memory)

    def test_ai_function_directory_exposes_secure_chat_and_transcription_routes(self):
        names = sorted(path.name for path in (self.root / 'functions/api/ai').iterdir())
        self.assertEqual(names, ['chat.js', 'elevenlabs.js', 'horde', 'prompts.js', 'transcribe.js', 'tts-voices.js', 'tts.js', 'vision-models.js', 'vision.js'])
        chat = (self.root / 'functions/api/ai/chat.js').read_text(encoding='utf-8')
        transcribe = (self.root / 'functions/api/ai/transcribe.js').read_text(encoding='utf-8')
        tts = (self.root / 'functions/api/ai/tts.js').read_text(encoding='utf-8')
        tts_voices = (self.root / 'functions/api/ai/tts-voices.js').read_text(encoding='utf-8')
        self.assertIn('sameOrigin(request)', tts)
        self.assertIn('sameOrigin(request)', tts_voices)
        self.assertIn('streamRequested', chat)
        self.assertIn('text/event-stream', chat)
        self.assertIn('api.openai.com/v1/audio/transcriptions', transcribe)
        self.assertIn('api.groq.com/openai/v1/audio/transcriptions', transcribe)




    def test_assistant_style_requires_signore_and_clean_punctuation(self):
        prompt = server.SYSTEM_PROMPT
        cloud_prompt = (self.root / 'functions' / 'api' / 'ai' / 'prompts.js').read_text(encoding='utf-8')
        source = self.html
        self.assertIn('virgola del vocativo', prompt)
        self.assertIn('spazio dopo virgole, punti e due punti', prompt)
        self.assertIn('paragrafi separati da una riga vuota', prompt)
        self.assertIn('vocativo «Signore,»', cloud_prompt)
        self.assertIn('nessuno spazio prima', cloud_prompt)
        self.assertIn('una riga vuota', cloud_prompt)
        self.assertIn('function ensureSignoreVocative(text)', source)
        self.assertIn("return 'Signore, '+first+clean.slice(1)", source)

    def test_reactor_has_no_static_photo_dependency(self):
        from pathlib import Path
        page = Path(__file__).resolve().parents[1] / 'index.html'
        source = page.read_text(encoding='utf-8')
        self.assertNotIn('jarvis-reactor-reference.png', source)
        self.assertNotIn('reactorReference', source)
        self.assertIn('<canvas id="core" aria-hidden="true"></canvas>', source)
        self.assertIn('<canvas id="bootCore" aria-hidden="true"></canvas>', source)

    def test_canvas_draws_own_particles_and_filaments(self):
        from pathlib import Path
        page = Path(__file__).resolve().parents[1] / 'index.html'
        source = page.read_text(encoding='utf-8')
        self.assertIn('reactorInnerParticles=Array.from', source)
        self.assertIn('reactorParticles=Array.from', source)
        self.assertIn('function drawString(', source)
        self.assertIn('Eight soft orbital strings wrap the spherical body', source)
        self.assertNotIn('p.angle+t*p.speed', source)


    def test_esp32_manager_routes_and_ui_controls_exist(self):
        parser = IdParser(); parser.feed(self.html); ids = set(parser.ids)
        for item in ('esp32Btn','esp32Modal','espSaveDevice','espCheckStatus','espGpioApply','espArchiveFirmware','espFlashOta','espUsbFlash','espUsbSegments'):
            with self.subTest(item=item): self.assertIn(item, ids)
        source = (self.root / 'server.py').read_text(encoding='utf-8')
        for route in ('/api/esp32/devices','/api/esp32/firmwares','/api/esp32/status','/api/esp32/device/save','/api/esp32/gpio','/api/esp32/firmware/flash'):
            with self.subTest(route=route): self.assertIn(route, source)
        self.assertIn('0x1000000', self.html)
        self.assertIn("import('https://esm.sh/esptool-js@0.7.1?bundle')", self.html)

    def test_esp32_agent_has_authenticated_ota_and_gpio_deny_by_default(self):
        agent = self.root / 'firmware' / 'ESP32S3_AETHER_AGENT'
        source = (agent / 'src' / 'main.cpp').read_text(encoding='utf-8')
        self.assertIn('Authorization', source)
        self.assertIn('X-Firmware-SHA256', source)
        self.assertIn('Update.begin(UPDATE_SIZE_UNKNOWN)', source)
        self.assertIn('AETHER_ALLOWED_OUTPUT_PINS[] = {0xFF}', source)
        partitions = (agent / 'partitions_16mb_ota.csv').read_text(encoding='utf-8')
        self.assertIn('ota_0', partitions); self.assertIn('ota_1', partitions); self.assertIn('otadata', partitions)

    def test_esp32_t_embed_flash_profile_is_explicit(self):
        fw = self.root / 'firmware' / 'ESP32S3_AETHER_AGENT'
        config = (fw / 'platformio.ini').read_text(encoding='utf-8')
        self.assertIn('platform = espressif32@6.12.0', config)
        self.assertIn('board = lilygo-t-display-s3', config)
        self.assertIn('board_build.flash_size = 16MB', config)
        self.assertIn('board_build.flash_mode = qio', config)
        self.assertIn('board_build.partitions = partitions_16mb_ota.csv', config)
        self.assertIn('espUsbFlashMode', self.html)
        self.assertIn("flashMode:$('espUsbFlashMode').value||'qio'", self.html)


if __name__ == '__main__':
    unittest.main()
