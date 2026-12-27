import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import '../schematik-bridge.js';

const bridge = globalThis.FogSchematikBridge;
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('Schematik bridge exports the documented app URL and board profiles', () => {
  assert.ok(bridge);
  assert.equal(bridge.APP_URL, 'https://www.schematik.io/app');
  for (const id of ['t-embed', 'esp32s3', 'uno', 'mega', 'pico', 'mbot']) {
    assert.ok(bridge.BOARD_PROFILES[id], `missing board profile ${id}`);
  }
});

test('T-Embed prompt contains its known pin map and explicit hardware caveats', () => {
  const prompt = bridge.buildPrompt({
    title: 'T-Embed environmental monitor', board: 't-embed', framework: 'arduino',
    description: 'Read temperature and humidity and show values on the built-in display.',
    components: 'ST7789V, I2C temperature sensor, onboard controls',
    constraints: 'Preserve onboard peripherals and use a low-voltage supply.'
  });
  for (const token of ['GPIO15', 'GPIO13', 'GPIO12', 'GPIO11', 'GPIO7', 'GPIO45', 'GPIO42', 'GPIO16', 'GPIO17', '3.3 V', 'CC1101']) {
    assert.ok(prompt.includes(token), `T-Embed prompt missing ${token}`);
  }
  assert.match(prompt, /Do not connect the project to mains voltage/i);
  assert.match(prompt, /buildable microcontroller hardware project/i);
});

test('ESP-IDF is explicitly distinguished from Arduino setup and loop', () => {
  const prompt = bridge.buildPrompt({ board: 'esp32s3', framework: 'esp-idf', description: 'Control a status LED and report state over serial.' });
  assert.match(prompt, /Native ESP-IDF C\/C\+\+ \(not Arduino setup\/loop\)/);
  assert.match(prompt, /include app_main\(\), CMakeLists\.txt/i);
});

test('prompt builder rejects underspecified projects and unsafe file paths', () => {
  assert.throws(() => bridge.buildPrompt({ description: 'LED' }), /almeno 8 caratteri/i);
  assert.equal(bridge.safeProjectPath('src/main.cpp'), true);
  assert.equal(bridge.safeProjectPath('CMakeLists.txt'), true);
  assert.equal(bridge.safeProjectPath('../main.cpp'), false);
  assert.equal(bridge.safeProjectPath('src/../../secrets.txt'), false);
  assert.equal(bridge.safeProjectPath('.env'), false);
  assert.equal(bridge.safeProjectPath('payload.exe'), false);
});

test('project importer reads multi-file project JSON and preserves board/framework', async () => {
  const payload = {
    format: 'FOGLABS-MICRO-PROJECT', version: 1,
    project: {
      title: 'Schematik LED controller', board: 't-embed', framework: 'arduino',
      files: [
        { name: 'src/main.ino', content: 'void setup(){}\nvoid loop(){}' },
        { name: 'src/status.cpp', content: 'int statusValue(){ return 1; }' },
        { name: 'include/status.h', content: '#pragma once\nint statusValue();' },
        { name: 'README.md', content: '# Imported project' }
      ]
    }
  };
  const file = new Blob([JSON.stringify(payload)], { type: 'application/json' });
  Object.defineProperty(file, 'name', { value: 'schematik-project.json' });
  const imported = await bridge.readProjectFiles([file]);
  assert.equal(imported.title, 'Schematik LED controller');
  assert.equal(imported.board, 't-embed');
  assert.equal(imported.framework, 'arduino');
  assert.deepEqual(imported.files.map(item => item.name), ['src/main.ino', 'src/status.cpp', 'include/status.h', 'README.md']);
});

test('project importer rejects unsupported and oversized files', async () => {
  const unsupported = new Blob(['not source']);
  Object.defineProperty(unsupported, 'name', { value: 'payload.exe' });
  await assert.rejects(() => bridge.readProjectFiles([unsupported]), /non supportato/i);
  const oversized = new Blob(['x'.repeat(122 * 1024)]);
  Object.defineProperty(oversized, 'name', { value: 'src/main.cpp' });
  await assert.rejects(() => bridge.readProjectFiles([oversized]), /supera 120 KB/i);
});

test('JARVIS registers the bridge, voice commands, Micro Lab handoff and Pages asset', () => {
  const js = read('prime-workspace.js');
  const index = read('index.html');
  const manifest = read('functions/api/owner/manifest.js');
  const pagesCheck = read('scripts/check-pages-build.mjs');
  assert.match(js, /'fog-schematik-bridge': \[/);
  assert.match(js, /async function renderSchematikBridge\(/);
  assert.match(js, /state\.pendingSchematikImport/);
  assert.match(js, /open\('fog-schematik-bridge'/);
  assert.match(js, /open\('fog-micro-lab'/);
  assert.match(js, /tramite\|con\|usando/);
  const intentStart = js.indexOf('const directPatterns=[');
  const intentEnd = js.indexOf('if(directPatterns.some', intentStart);
  const intentBlock = js.slice(intentStart, intentEnd);
  assert.ok(intentStart >= 0 && intentEnd > intentStart, 'voice direct-intent block exists');
  assert.ok(intentBlock.includes('usa|avvia|apri'), 'Schematik open/launch commands enter the PRIME voice dispatcher');
  assert.ok(intentBlock.includes('crea|programma|progetta|genera|scrivi|sviluppa'), 'C++ programming commands enter the PRIME voice dispatcher');
  assert.ok(intentBlock.includes('c\\+\\+'), 'explicit C++ Schematik phrasing is recognized');
  const schematikPatterns = intentBlock.split('\n').filter(line => line.includes('schematik')).slice(0, 3).map(line => {
    const literal = line.match(/\/(.*)\/([a-z]+),?$/i);
    assert.ok(literal, `valid direct-intent regex: ${line}`);
    return new RegExp(literal[1], literal[2]);
  });
  for (const phrase of [
    'apri Schematik per un controller LED',
    'programma un controller LED tramite Schematik',
    'programma C++ con Schematik per T-Embed',
    'progetta C++ usando Schematik'
  ]) assert.ok(schematikPatterns.some(pattern => pattern.test(phrase)), `voice phrase routed: ${phrase}`);
  assert.ok(js.includes('(?:crea|programma|progetta|genera|scrivi|sviluppa)\\s+(?:in\\s+)?c\\+\\+\\s+(?:tramite|con|usando)\\s+schematik'), 'C++ voice handler accepts all supported verbs');
  assert.match(js, /schematik/i);
  assert.match(index, /schematik-bridge\.js\?v=5303/);
  assert.match(manifest, /id: 'fog-schematik-bridge'/);
  assert.match(manifest, /id: 'fog-micro-lab'/);
  assert.match(pagesCheck, /'schematik-bridge\.js'/);
});

test('source and public Schematik bridge assets are byte-identical', () => {
  assert.deepEqual(readFileSync(new URL('../schematik-bridge.js', import.meta.url)), readFileSync(new URL('../public/schematik-bridge.js', import.meta.url)));
  assert.equal(read('index.html'), read('public/index.html'));
  assert.equal(read('prime-workspace.js'), read('public/prime-workspace.js'));
});
