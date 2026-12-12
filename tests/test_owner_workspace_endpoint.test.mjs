import test from 'node:test';
import assert from 'node:assert/strict';
import { issueOwnerSession } from '../functions/api/_shared.js';
import { onRequestGet, onRequestPost } from '../functions/api/owner/workspace.js';

const OWNER = 'Fog user 2024 05';
const SECRET = 'unit-test-only-secret-value-that-is-long-enough-123456789';

function createDb() {
  const rows = new Map();
  const key = (owner, id) => `${owner}::${id}`;
  return {
    rows,
    prepare(sql) {
      return {
        bind(...args) {
          return {
            async all() {
              const [owner, kind] = args;
              const values = [...rows.values()].filter(row => row.owner_id === owner && (!sql.includes('AND kind = ?') || row.kind === kind));
              values.sort((a, b) => b.updated_at.localeCompare(a.updated_at));
              return { results: values.slice(0, 200) };
            },
            async run() {
              if (sql.startsWith('DELETE')) rows.delete(key(args[0], args[1]));
              else {
                const [owner_id, item_id, kind, title, content, meta_json, created_at, updated_at] = args;
                rows.set(key(owner_id, item_id), { item_id, owner_id, kind, title, content, meta_json, created_at, updated_at });
              }
              return { success: true };
            }
          };
        }
      };
    },
    async batch(statements) {
      for (const statement of statements) await statement.run();
      return { success: true };
    }
  };
}

async function ownerToken() { return issueOwnerSession(OWNER, SECRET); }
function getRequest(token, origin = 'https://aether.test') {
  return new Request('https://aether.test/api/owner/workspace?kind=all', { headers: { Origin: origin, Authorization: token ? `Bearer ${token}` : '' } });
}
function postRequest(token, body, origin = 'https://aether.test') {
  return new Request('https://aether.test/api/owner/workspace', { method: 'POST', headers: { Origin: origin, Authorization: token ? `Bearer ${token}` : '', 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
}

test('workspace API rejects a foreign origin', async () => {
  const token = await ownerToken();
  const response = await onRequestGet({ request: getRequest(token, 'https://evil.test'), env: { FOGLABS_SESSION_SECRET: SECRET, FOGLABS_OWNER_CODE: OWNER, AETHER_DB: createDb() } });
  assert.equal(response.status, 403);
});

test('workspace API rejects non-owner sessions', async () => {
  const response = await onRequestGet({ request: getRequest('not-a-session'), env: { FOGLABS_SESSION_SECRET: SECRET, FOGLABS_OWNER_CODE: OWNER, AETHER_DB: createDb() } });
  assert.equal(response.status, 401);
});

test('workspace API clearly requires D1', async () => {
  const token = await ownerToken();
  const response = await onRequestGet({ request: getRequest(token), env: { FOGLABS_SESSION_SECRET: SECRET, FOGLABS_OWNER_CODE: OWNER } });
  const data = await response.json();
  assert.equal(response.status, 503);
  assert.equal(data.code, 'D1_NOT_CONFIGURED');
});

test('owner can save and read a private memory record', async () => {
  const token = await ownerToken();
  const env = { FOGLABS_SESSION_SECRET: SECRET, FOGLABS_OWNER_CODE: OWNER, AETHER_DB: createDb() };
  const save = await onRequestPost({ request: postRequest(token, { action: 'upsert', item: { kind: 'memory', title: 'FogLabs project', content: 'Decisione privata del proprietario' } }), env });
  assert.equal(save.status, 200);
  const saved = await save.json();
  assert.equal(saved.item.kind, 'memory');
  const read = await onRequestGet({ request: getRequest(token), env });
  const data = await read.json();
  assert.equal(data.items.length, 1);
  assert.equal(data.items[0].content, 'Decisione privata del proprietario');
  assert.equal(data.items[0].title, 'FogLabs project');
});

test('Vault rejects plaintext before it reaches D1', async () => {
  const token = await ownerToken();
  const response = await onRequestPost({ request: postRequest(token, { action: 'upsert', item: { kind: 'vault', title: 'Test', content: 'plaintext secret', meta: {} } }), env: { FOGLABS_SESSION_SECRET: SECRET, FOGLABS_OWNER_CODE: OWNER, AETHER_DB: createDb() } });
  assert.equal(response.status, 400);
  const data = await response.json();
  assert.match(data.error, /soltanto contenuti cifrati/i);
});

test('Automation API rejects actions outside its allowlist', async () => {
  const token = await ownerToken();
  const response = await onRequestPost({ request: postRequest(token, { action: 'upsert', item: { kind: 'automation', title: 'Unsafe', content: 'esegui comando esterno', meta: { action: 'run_shell' } } }), env: { FOGLABS_SESSION_SECRET: SECRET, FOGLABS_OWNER_CODE: OWNER, AETHER_DB: createDb() } });
  assert.equal(response.status, 400);
  const data = await response.json();
  assert.match(data.error, /non autorizzata/i);
});

test('validly signed but different account cannot read owner workspace', async () => {
  const otherToken = await issueOwnerSession('Different Account', SECRET);
  const env = { FOGLABS_SESSION_SECRET: SECRET, FOGLABS_OWNER_CODE: OWNER, AETHER_DB: createDb() };
  const response = await onRequestGet({ request: getRequest(otherToken), env });
  assert.equal(response.status, 401);
});

test('Agent Orchestrator provider and state metadata persist in D1', async () => {
  const token = await ownerToken();
  const env = { FOGLABS_SESSION_SECRET: SECRET, FOGLABS_OWNER_CODE: OWNER, AETHER_DB: createDb() };
  const save = await onRequestPost({ request: postRequest(token, { action: 'upsert', item: { kind: 'task', title: 'Build PRIME', content: 'Plan', meta: { provider: 'aihorde', state: 'planned', steps: [{ title: 'Test API', done: false }] } } }), env });
  assert.equal(save.status, 200);
  const data = await save.json();
  assert.equal(data.item.meta.provider, 'aihorde');
  assert.equal(data.item.meta.state, 'planned');
  assert.equal(data.item.meta.steps[0].title, 'Test API');
});
