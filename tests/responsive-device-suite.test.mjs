import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('main JARVIS page includes safe-area and dynamic viewport support', () => {
  const html = read('index.html');
  assert.match(html, /name="viewport"[^>]*viewport-fit=cover/i);
  assert.match(html, /jarvis-5-29-3-responsive-device-suite/);
  assert.match(html, /100dvh/);
  assert.match(html, /env\(safe-area-inset-bottom/);
});

test('responsive breakpoints cover small phones, tablets and landscape devices', () => {
  const html = read('index.html');
  for (const breakpoint of ['max-width:720px', 'max-width:420px', 'max-width:350px', 'max-width:1180px']) {
    assert.ok(html.includes(breakpoint), `missing breakpoint ${breakpoint}`);
  }
  assert.match(html, /orientation:landscape/);
  assert.match(html, /prefers-reduced-motion:reduce/);
});

test('mobile authentication and dialogs remain scrollable and touch-friendly', () => {
  const html = read('index.html');
  assert.match(html, /\.profile-card\{[^}]*max-height:calc\(100dvh/i);
  assert.match(html, /\.dialog[^}]*overscroll-behavior:contain/i);
  assert.match(html, /\.chatbar input\{[^}]*min-height:48px/i);
  assert.match(html, /\.profile-card input\{[^}]*font-size:16px/i);
});

test('phone scanner provides safe-area, touch and landscape styles', () => {
  const html = read('phone-camera.html');
  assert.match(html, /jarvis-phone-responsive-5-29-2/);
  assert.match(html, /100dvh/);
  assert.match(html, /orientation:landscape/);
  assert.match(html, /min-height:44px/);
});

test('3D viewer uses a handheld GPU budget and responsive controls', () => {
  const html = read('viewer3d.html');
  assert.match(html, /jarvis-viewer-responsive-5-29-3/);
  assert.match(html, /compactRenderTarget/);
  assert.match(html, /deviceLite\?\.85:\(deviceBalanced\?1:\(compactRenderTarget\?1\.2:1\.75\)\)/);
  assert.match(html, /orientation:landscape/);
  assert.match(html, /prefers-reduced-motion:reduce/);
});

test('Pages public entry points are byte-identical to their source files', () => {
  for (const path of ['index.html', 'phone-camera.html', 'viewer3d.html', 'manifest.webmanifest', 'sw.js']) {
    assert.equal(read(path), read(`public/${path}`), `${path} differs from public/${path}`);
  }
});

test('release metadata consistently identifies JARVIS 5.29.9', () => {
  assert.match(read('index.html'), /5\.29\.9/);
  assert.match(read('manifest.webmanifest'), /"version":\s*"5\.29\.9"/);
  assert.match(read('package.json'), /"version":\s*"5\.29\.9"/);
  assert.match(read('sw.js'), /5\.29\.9/);
});
