import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequestGet, onRequestPost } from '../functions/api/ai/elevenlabs.js';
import { issueOwnerSession } from '../functions/api/_shared.js';

const env = {
  FOGLABS_OWNER_CODE: 'jarvis-owner',
  FOGLABS_SESSION_SECRET: 'test-secret-with-more-than-thirty-two-characters',
  ELEVENLABS_API_KEY: 'test-elevenlabs-key'
};
const ownerToken = await issueOwnerSession(env.FOGLABS_OWNER_CODE, env.FOGLABS_SESSION_SECRET);
const makeRequest = (method, body = undefined, token = ownerToken) => new Request('https://jarvis.example/api/ai/elevenlabs', {
  method,
  headers: {
    Origin: 'https://jarvis.example',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(body === undefined ? {} : { 'Content-Type': 'application/json', 'Content-Length': String(JSON.stringify(body).length) })
  },
  ...(body === undefined ? {} : { body: JSON.stringify(body) })
});

test('ElevenLabs status is available only to the verified owner', async () => {
  const denied = await onRequestGet({ request: makeRequest('GET', undefined, ''), env });
  assert.equal(denied.status, 401);
  const allowed = await onRequestGet({ request: makeRequest('GET'), env });
  const data = await allowed.json();
  assert.equal(allowed.status, 200);
  assert.equal(data.available, true);
  assert.equal(data.voice, 'JARVIS 5.2');
  assert.equal(JSON.stringify(data).includes(env.ELEVENLABS_API_KEY), false);
});

test('ElevenLabs TTS sends text to the configured private provider and returns MP3', async () => {
  const originalFetch = globalThis.fetch;
  let captured;
  globalThis.fetch = async (url, init) => {
    captured = { url: String(url), init };
    return new Response(new Uint8Array(512).fill(7), { status: 200, headers: { 'Content-Type': 'audio/mpeg' } });
  };
  try {
    const response = await onRequestPost({ request: makeRequest('POST', { text: 'Buongiorno, signore.' }), env });
    assert.equal(response.status, 200);
    assert.match(response.headers.get('Content-Type'), /audio\/mpeg/);
    assert.equal((await response.arrayBuffer()).byteLength, 512);
    assert.match(captured.url, /r8oz8HHD1IKAxRpCP7re/);
    assert.equal(captured.init.headers['xi-api-key'], env.ELEVENLABS_API_KEY);
    const payload = JSON.parse(captured.init.body);
    assert.equal(payload.text, 'Buongiorno, signore.');
    assert.equal(payload.model_id, 'eleven_multilingual_v2');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('ElevenLabs TTS rejects oversized text and missing API credentials', async () => {
  const tooLong = await onRequestPost({ request: makeRequest('POST', { text: 'x'.repeat(3001) }), env });
  assert.equal(tooLong.status, 400);
  const missingKey = await onRequestPost({ request: makeRequest('POST', { text: 'Ciao.' }), env: { ...env, ELEVENLABS_API_KEY: '' } });
  assert.equal(missingKey.status, 503);
});

test('ElevenLabs provider errors are converted into safe JSON messages', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ detail: { message: 'Quota reached' } }), { status: 429, headers: { 'Content-Type': 'application/json' } });
  try {
    const response = await onRequestPost({ request: makeRequest('POST', { text: 'Test.' }), env });
    const data = await response.json();
    assert.equal(response.status, 429);
    assert.match(data.error, /Limite o credito ElevenLabs/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
