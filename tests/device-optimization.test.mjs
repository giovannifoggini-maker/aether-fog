import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('optimization button and dialog are present in the main UI', () => {
  const html = read('index.html');
  assert.match(html, /id="deviceOptimizeBtn"/);
  assert.match(html, /id="deviceOptimizationModal"/);
  assert.match(html, /id="applyRecommendedDeviceMode"/);
  assert.match(html, /id="applyLiteDeviceMode"/);
  assert.match(html, /id="restoreFullDeviceMode"/);
  assert.match(html, /device-optimization\.css\?v=5\.30\.1/);
  assert.match(html, /device-optimization\.js\?v=5\.30\.1/);
});

test('optimization is local to the device and does not change account or role data', () => {
  const js = read('device-optimization.js');
  assert.match(js, /jarvis\.device\.optimization\.v1/);
  assert.match(js, /accountUnaffected:\s*true/);
  assert.doesNotMatch(js, /foglabs\.jarvis\.profile\.v1|semi_owner|FOGLABS_SEMI_OWNER_PASSWORD|sessionToken/i);
  assert.doesNotMatch(js, /fetch\s*\(/);
  const html = read('index.html');
  assert.match(html, /account proprietario, l'account greg/i);
});

test('light and balanced profiles adapt the main reactor and frame frequency', () => {
  const html = read('index.html');
  assert.match(html, /dataset\.deviceMode==='lite'/);
  assert.match(html, /shellCount=liteMode\?/);
  assert.match(html, /innerCount=liteMode\?/);
  assert.match(html, /optimizedFrameGap=renderMode==='lite'\?50/);
  assert.match(html, /aether:device-profile-change/);
});

test('light profile temporarily selects ECO camera constraints and restores saved selection', () => {
  const html = read('index.html');
  assert.match(html, /if\(document\.documentElement\.dataset\.deviceMode==='lite'\)mode='eco'/);
  assert.match(html, /window\.addEventListener\('aether:device-profile-change'/);
  assert.match(html, /cameraPerformanceMode='auto'/);
});

test('3D viewer reads the same local profile and caps renderer work', () => {
  const html = read('viewer3d.html');
  assert.match(html, /jarvis\.device\.optimization\.v1/);
  assert.match(html, /deviceLite\?/);
  assert.match(html, /renderInterval=deviceLite\?50/);
});

test('lite CSS reduces effects without hiding application modules', () => {
  const css = read('device-optimization.css');
  assert.match(css, /html\[data-device-mode="lite"\]/);
  assert.match(css, /backdrop-filter:none/);
  assert.match(css, /animation:none/);
  assert.doesNotMatch(css, /\.prime-card\s*\{[^}]*display\s*:\s*none/i);
  assert.doesNotMatch(css, /\.prime-group\s*\{[^}]*display\s*:\s*none/i);
});

test('public entry points and new optimization assets are synchronized', () => {
  for (const name of ['index.html','viewer3d.html','manifest.webmanifest','sw.js','device-optimization.css','device-optimization.js']) {
    assert.equal(read(name), read(`public/${name}`), `${name} differs from public copy`);
  }
});
