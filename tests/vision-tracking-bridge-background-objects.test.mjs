import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');

function scriptContaining(marker) {
  const markerIndex = html.indexOf(marker);
  assert.notEqual(markerIndex, -1, `marker missing: ${marker}`);
  const start = html.lastIndexOf('<script', markerIndex);
  const end = html.indexOf('</script>', markerIndex);
  assert.ok(start >= 0 && end > markerIndex, `script block not found for: ${marker}`);
  return html.slice(start, end);
}

test('hand-tracking engine does not call a private function from another script scope', () => {
  const engine = scriptContaining('// ---------------- LOCAL OBJECT DETECTION ----------------');
  assert.doesNotMatch(engine, /\bpostHandLandmarksToPrimeViewer\s*\(/);
  assert.match(engine, /window\.__jarvisHandLandmarksSnapshot\s*=\s*handDetail/);
  assert.match(engine, /new CustomEvent\('jarvis:hand-landmarks'/);
});

test('PRIME viewer receives hand landmarks through the shared window event bridge', () => {
  const viewer = scriptContaining('function ensurePrimeViewerShell()');
  assert.match(viewer, /window\.addEventListener\('jarvis:hand-landmarks'/);
  assert.match(viewer, /window\.__jarvisHandLandmarksSnapshot/);
  assert.match(viewer, /frame\.contentWindow\.postMessage\(payload,location\.origin\)/);
});

test('background object analysis is opt-in, local and independent from hand tracking', () => {
  assert.match(html, /id="visionBackgroundObjects"/);
  assert.match(html, /async function setBackgroundObjectAnalysis\(enabled/);
  assert.match(html, /backgroundObjectAnalysisEnabled\s*\|\|\s*\$\('cameraModal'\)/);
  assert.match(html, /detectObjectsInSource\(source,24,backgroundObjectAnalysisEnabled \? 0\.24 : 0\.30,640\)/);
  assert.match(html, /async function detectObjectsInSource\(source,maxObjects=24,minScore=\.26,maxDimension=640\)/);
  assert.match(html, /p\.class!==\s*'person'/);
  assert.match(html, /jarvisBackgroundObjectHud/);
  assert.match(html, /attiva\|avvia\|inizia/);
  assert.match(html, /ferma\|spegni\|disattiva/);
});

test('background detections are rendered as a separate HUD and global overlay', () => {
  assert.match(html, /SFONDO RILEVATO/);
  assert.match(html, /const hasObjects=backgroundObjectAnalysisEnabled&&lastVisionPredictions\.length>0/);
  assert.match(html, /ANALISI SFONDO ATTIVA · NESSUN OGGETTO COMUNE RICONOSCIUTO/);
});
