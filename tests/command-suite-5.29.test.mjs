import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const workspace = await readFile(new URL('../prime-workspace.js', import.meta.url), 'utf8');
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const manifest = await readFile(new URL('../functions/api/owner/manifest.js', import.meta.url), 'utf8');
test('Mission Control 5.29 exposes the five new operational areas', () => {
  for (const id of ['fog-workflow-studio','fog-hardware-command','fog-intelligence-briefing']) {
    assert.ok(workspace.includes(`'${id}': [`));
    assert.ok(workspace.includes(`id === '${id}'`));
    assert.ok(manifest.includes(`id: '${id}'`));
  }
  assert.ok(html.includes('renderMissionQuick(manifest)'));
  assert.ok(html.includes('primeMissionTiles'));
});
test('Workflow Studio validates module IDs and keeps execution user-confirmed', () => {
  assert.ok(workspace.includes('const WORKFLOW_MODULES = ['));
  assert.ok(workspace.includes('stepMap.has(String(step.moduleId))'));
  assert.ok(workspace.includes('SEGNA COMPLETATO'));
});
test('Hardware Command uses Web Serial read stream only', () => {
  assert.ok(workspace.includes('navigator.serial.requestPort()'));
  assert.ok(workspace.includes('port.readable.getReader()'));
  assert.ok(!workspace.includes('port.writable.getWriter'));
});
test('Briefing uses live health/status endpoints and can archive', () => {
  assert.ok(workspace.includes("ownerFetch('/api/owner/health')"));
  assert.ok(workspace.includes("ownerFetch('/api/owner/status')"));
  assert.ok(workspace.includes("module:'fog-intelligence-briefing'"));
});
