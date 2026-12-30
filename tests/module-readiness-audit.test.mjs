import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { webcrypto } from 'node:crypto';
globalThis.crypto ??= webcrypto;

import { issueOwnerSession, issueSemiOwnerSession } from '../functions/api/_shared.js';
import { onRequestGet as manifestGet } from '../functions/api/owner/manifest.js';

const secret = 'module-readiness-test-session-secret-2026';
const env = {
  FOGLABS_SESSION_SECRET: secret,
  FOGLABS_OWNER_CODE: 'Fog user 2024 05',
  FOGLABS_SEMI_OWNER_PASSWORD: 'readiness-only-test-password'
};

async function getManifest(token) {
  const request = new Request('https://jarvis-6c5.pages.dev/api/owner/manifest', {
    headers: {
      Origin: 'https://jarvis-6c5.pages.dev',
      Authorization: `Bearer ${token}`
    }
  });
  const response = await manifestGet({ request, env });
  assert.equal(response.status, 200);
  return response.json();
}

const [ownerToken, semiToken] = await Promise.all([
  issueOwnerSession(env.FOGLABS_OWNER_CODE, secret),
  issueSemiOwnerSession('greg', secret, env.FOGLABS_SEMI_OWNER_PASSWORD)
]);
const ownerData = await getManifest(ownerToken);
const semiData = await getManifest(semiToken);
const workspace = await readFile(new URL('../prime-workspace.js', import.meta.url), 'utf8');
const index = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const professional = await readFile(new URL('../prime-professional-tools.js', import.meta.url), 'utf8');

function directRoutes(source) {
  const match = source.match(/const DIRECT_WORKSPACE_RENDERERS = new Set\(\[([\s\S]*?)\]\);/);
  assert.ok(match, 'direct workspace renderer registry must exist');
  return new Set([...match[1].matchAll(/'([^']+)'/g)].map(entry => entry[1]));
}

test('owner manifest has a unique, classified module inventory and finalization center', () => {
  assert.ok(ownerData.ok);
  assert.equal(ownerData.modules.length, 157);
  const ids = ownerData.modules.map(module => module.id);
  assert.equal(new Set(ids).size, ids.length, 'module ids must be unique');
  for (const module of ownerData.modules) {
    assert.ok(['ready', 'limited', 'foundation', 'planned'].includes(module.status), `${module.id}: invalid status`);
    assert.ok(module.workspace || module.action, `${module.id}: missing launch target`);
  }
  assert.ok(ownerData.modules.some(module => module.id === 'fog-module-readiness'));
  assert.ok(workspace.includes("else if (id === 'fog-module-readiness') await renderFogModuleReadiness(body);"));
  assert.ok(index.includes("module.status==='planned'"), 'planned catalogue cards must not launch');
});

test('semi-owner can use readiness but does not receive owner-only Desktop Pilot', () => {
  const ownerIds = new Set(ownerData.modules.map(module => module.id));
  const semiIds = new Set(semiData.modules.map(module => module.id));
  assert.ok(ownerIds.has('fog-module-readiness'));
  assert.ok(semiIds.has('fog-module-readiness'));
  assert.ok(ownerIds.has('fog-desktop-pilot'));
  assert.ok(ownerIds.has('fog-remote-desktop'));
  assert.ok(!semiIds.has('fog-desktop-pilot'));
  assert.ok(!semiIds.has('fog-remote-desktop'));
});

test('every direct workspace launch target maps to an explicit renderer branch', () => {
  const routes = directRoutes(workspace);
  const openStart = workspace.indexOf("      if (id === 'agent-orchestrator')");
  const openEnd = workspace.indexOf("      window.dispatchEvent(new CustomEvent('aether:prime-module-opened'", openStart);
  assert.ok(openStart >= 0 && openEnd > openStart);
  const dispatch = workspace.slice(openStart, openEnd);
  const handled = new Set([...dispatch.matchAll(/id\s*===\s*'([^']+)'/g)].map(entry => entry[1]));
  for (const entry of dispatch.matchAll(/\[([^\]]+)\]\.includes\(id\)/g)) {
    for (const id of entry[1].matchAll(/'([^']+)'/g)) handled.add(id[1]);
  }
  const missing = [...routes].filter(id => !handled.has(id));
  assert.deepEqual(missing, [], `registered direct routes missing renderer branches: ${missing.join(', ')}`);
});

test('professional and action targets use registered renderers or action buttons', () => {
  assert.ok(workspace.includes("if(value.startsWith('pro-tool:'))return typeof window.JarvisProfessionalTools?.render==='function';"));
  assert.ok(workspace.includes('await window.JarvisProfessionalTools.render(body, proToolId'));
  assert.ok(professional.includes('function renderDigitalTwinOrRequirements'));
  assert.ok(professional.includes('return renderDigitalTwinOrRequirements(rootGrid,id)'));
  const actionBlock = index.match(/const actionButtons=\{([\s\S]*?)\n  \};/);
  assert.ok(actionBlock, 'main action button registry must exist');
  const actionKeys = new Set([...actionBlock[1].matchAll(/^\s*['"]?([a-z0-9-]+)['"]?\s*:/gm)].map(entry => entry[1]));
  const missingActions = ownerData.modules.filter(module => !module.workspace && module.action && !actionKeys.has(module.action));
  assert.deepEqual(missingActions.map(module => module.id), [], 'unregistered action targets remain');
});

test('owner-only Desktop Pilot and Remote Desktop are checked against the verified server role', () => {
  assert.ok(workspace.includes("if ((id === 'fog-desktop-pilot' || proToolId === 'fog-remote-desktop') && state.accountRole !== 'owner')"));
  assert.ok(workspace.includes("if(state.accountRole==='owner'){quickActions.append(button('DESKTOP PILOT · WINDOWS'"));
  assert.ok(workspace.includes("if(state.accountRole==='owner')recoveryActions.splice"));
  assert.ok(workspace.includes("if(state.accountRole==='owner'){try{const desktop=await window.JarvisDesktopAgent?.morsechatStatus?.()"));
});

test('readiness report stores its TXT export content and local probes run once', () => {
  assert.ok(workspace.includes("downloadText('FOGLABS-MODULE-READINESS-'+new Date().toISOString().slice(0,10)+'.txt',lastReport.text,'text/plain')"));
  assert.ok(workspace.includes('modules:{total:modules.length,counts,routeFailures},checks,errors,text}'));
  assert.ok(workspace.includes('const localStorageOk=storageProbe();'));
  assert.ok(workspace.includes('const webglAvailable=webglProbe();'));
  assert.ok(!workspace.includes('return DIRECT_WORKSPACE_RENDERERS.has(value)||Object.prototype.hasOwnProperty.call(MODULES,value);'));
});
