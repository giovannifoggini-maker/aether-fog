import test from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { onRequestGet } from '../functions/api/owner/remote-camera.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const SESSION_ID = '123e4567-e89b-12d3-a456-426614174000';
const PHONE_TOKEN = 'a'.repeat(64);

class FakeD1 {
  constructor({ session = true } = {}) {
    this.columns = new Set([
      'session_id', 'owner_id', 'pair_code_hash', 'phone_token_hash', 'status',
      'created_at_ms', 'expires_at_ms', 'last_seen_ms', 'frame_seq',
      'frame_data_url', 'frame_captured_at_ms'
    ]);
    this.session = session;
    this.alters = [];
    this.pragmas = 0;
  }
  prepare(sql) {
    const db = this;
    let params = [];
    return {
      bind(...values) { params = values; return this; },
      async all() {
        if (/PRAGMA\s+table_info/i.test(sql)) {
          db.pragmas++;
          return { results: [...db.columns].map(name => ({ name })) };
        }
        return { results: [] };
      },
      async first() {
        if (/SELECT\s+session_id,owner_id,status,expires_at_ms,frame_data_url,frame_seq/i.test(sql)) {
          if (!db.session || params[0] !== SESSION_ID) return null;
          return { session_id: SESSION_ID, owner_id: 'owner', status: 'paired', expires_at_ms: Date.now() + 60_000, frame_data_url: null, frame_seq: 0 };
        }
        if (/SELECT\s+review_seq,review_client_id,review_status,review_summary,reviewed_at_ms/i.test(sql)) {
          return { review_seq: 0, review_client_id: null, review_status: null, review_summary: null, reviewed_at_ms: null };
        }
        return null;
      },
      async run() {
        const alter = sql.match(/ALTER\s+TABLE\s+prime_remote_camera_sessions\s+ADD\s+COLUMN\s+([a-z_]+)/i);
        if (alter) {
          const name = alter[1].toLowerCase();
          if (db.columns.has(name)) throw new Error('duplicate column name: ' + name);
          db.columns.add(name);
          db.alters.push(name);
        }
        return { success: true, meta: { changes: 1 } };
      }
    };
  }
}

function makeRequest(token = PHONE_TOKEN) {
  return new Request(`https://jarvis.example/api/owner/remote-camera?action=phone-status&sessionId=${SESSION_ID}`, {
    method: 'GET',
    headers: {
      Origin: 'https://jarvis.example',
      'X-Remote-Camera-Token': token
    }
  });
}

test('phone-status repairs absent review columns before reading review_seq', async () => {
  const db = new FakeD1();
  const response = await onRequestGet({ request: makeRequest(), env: { AETHER_DB: db } });
  const payload = await response.json();
  assert.equal(response.status, 200);
  assert.equal(payload.ok, true);
  assert.equal(payload.reviewSeq, 0);
  assert.ok(db.alters.includes('review_seq'));
  assert.equal(db.columns.has('review_status'), true);
  assert.equal(db.columns.has('frame_mime_type'), true);
  assert.equal(db.alters.length, 7);
  const secondResponse = await onRequestGet({ request: makeRequest(), env: { AETHER_DB: db } });
  assert.equal(secondResponse.status, 200);
  assert.equal(db.pragmas, 1, 'schema check is cached for the Worker isolate instead of repeating on every poll');
});

test('invalid phone token does not run schema DDL', async () => {
  const db = new FakeD1();
  const response = await onRequestGet({ request: makeRequest('short'), env: { AETHER_DB: db } });
  assert.equal(response.status, 401);
  assert.equal(db.pragmas, 0);
  assert.equal(db.alters.length, 0);
});

test('unknown phone session does not run schema DDL', async () => {
  const db = new FakeD1({ session: false });
  const response = await onRequestGet({ request: makeRequest(), env: { AETHER_DB: db } });
  assert.equal(response.status, 404);
  assert.equal(db.pragmas, 0);
  assert.equal(db.alters.length, 0);
});
