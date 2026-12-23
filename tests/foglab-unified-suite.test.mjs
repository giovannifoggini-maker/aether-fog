import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const workspace = await readFile(new URL('../prime-workspace.js', import.meta.url), 'utf8');
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');

test('FOG LAB unified department registry and dispatch exist', () => {
  for (const id of ['fog-core','fog-vision','fog-robotics','fog-automation','fog-web-scan','fog-fact-check','fog-trend','fog-link-map','fog-doc-ai','fog-compare','fog-knowledge']) {
    assert.ok(workspace.includes(`'${id}': [`), `missing registry ${id}`);
    assert.ok(workspace.includes(`id === '${id}'`), `missing renderer dispatch ${id}`);
  }
  assert.ok(workspace.includes('DEPARTMENTS · SISTEMI INTEGRATI FOG LAB'));
});

test('research tools use web source endpoint and real configured AI adapter', () => {
  assert.ok(workspace.includes("fetch('/api/research'"));
  assert.ok(workspace.includes('requestWorkspaceAI('));
  assert.ok(workspace.includes('pdfjs-dist@4.10.38'));
  assert.ok(workspace.includes('SALVA RAPPORTO IN FOG KNOWLEDGE'));
});

test('voice integration routes through the shared workspace dispatcher', () => {
  assert.ok(workspace.includes("'fog robotics':'fog-robotics'"));
  assert.ok(workspace.includes("'fog fact check':'fog-fact-check'"));
  assert.ok(workspace.includes("open('fog-fact-check',{surface:'foglab'})"));
  assert.ok(html.includes('window.JarvisPrimeWorkspace.handleVoiceCommand(text)'));
});

test('voice automation accepts Aether wake prefix without forcing the PRIME surface', () => {
  assert.ok(workspace.includes("normalize(text).replace(/^(?:aether|jarvis) /, '')"));
  assert.ok(!workspace.includes("async function runVoiceAutomation(text) {\n    state.surface = 'prime';"));
});
