import test from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
globalThis.crypto ??= webcrypto;

import { onRequestPost } from '../functions/api/profile/register.js';
import { issueOwnerSession, verifyOwnerSession, verifyPrimeSession } from '../functions/api/_shared.js';
import { onRequestGet as manifestGet } from '../functions/api/owner/manifest.js';
import { onRequestPost as gmailSend } from '../functions/api/gmail/send.js';
import { onRequestPost as googleChatSend } from '../functions/api/google-chat/send.js';
import { onRequestPost as viewerTicket } from '../functions/api/owner/viewer-ticket.js';

const SESSION_SECRET = 'test-session-secret-'.repeat(3);
const SEMI_PASSWORD = 'new-test-only-semi-owner-password';
const env = {
  FOGLABS_SESSION_SECRET: SESSION_SECRET,
  FOGLABS_SEMI_OWNER_PASSWORD: SEMI_PASSWORD,
  FOGLABS_OWNER_CODE: 'Fog user 2024 05',
  FOGLABS_OWNER_CLAIM_SECRET: 'owner-claim-secret-for-tests-0123456789'
};

function registrationRequest(username, semiOwnerPassword, ip = '192.0.2.77') {
  return new Request('https://jarvis-6c5.pages.dev/api/profile/register', {
    method: 'POST',
    headers: {
      Origin: 'https://jarvis-6c5.pages.dev',
      'Content-Type': 'application/json',
      'CF-Connecting-IP': ip
    },
    body: JSON.stringify({ username, semiOwnerPassword })
  });
}

test('greg registration issues a scoped semi_owner token', async () => {
  const response = await onRequestPost({ request: registrationRequest('greg', SEMI_PASSWORD), env });
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.profile.username, 'greg');
  assert.equal(data.profile.role, 'semi_owner');
  assert.ok(data.sessionToken);
  const verified = await verifyPrimeSession(data.sessionToken, env);
  assert.equal(verified?.sub, 'greg');
  assert.equal(verified?.role, 'semi_owner');
  assert.equal(await verifyOwnerSession(data.sessionToken, env), null);
});

test('greg rejects incorrect password and missing server secret', async () => {
  const wrong = await onRequestPost({ request: registrationRequest('greg', 'incorrect-password-xxxxxxxx', '192.0.2.78'), env });
  assert.equal(wrong.status, 403);
  const missing = await onRequestPost({ request: registrationRequest('greg', SEMI_PASSWORD, '192.0.2.79'), env: { ...env, FOGLABS_SEMI_OWNER_PASSWORD: '' } });
  assert.equal(missing.status, 503);
});

test('changing greg password revokes existing semi-owner sessions', async () => {
  const response = await onRequestPost({ request: registrationRequest('greg', SEMI_PASSWORD, '192.0.2.81'), env });
  const data = await response.json();
  assert.equal(await verifyPrimeSession(data.sessionToken, { ...env, FOGLABS_SEMI_OWNER_PASSWORD: 'rotated-test-password-with-length' }), null);
});

test('semi-owner manifest excludes owner-only connectors and panels', async () => {
  const registration = await onRequestPost({ request: registrationRequest('greg', SEMI_PASSWORD, '192.0.2.82'), env });
  const token = await registration.json();
  const request = new Request('https://jarvis-6c5.pages.dev/api/owner/manifest', {
    headers: { Origin: 'https://jarvis-6c5.pages.dev', Authorization: 'Bearer ' + token.sessionToken }
  });
  const response = await manifestGet({ request, env });
  assert.equal(response.status, 200);
  const data = await response.json();
  const ids = new Set(data.modules.map(item => item.id));
  for (const id of ['mission-control', 'fog-workflow-studio', 'knowledge', 'fog-hardware-command']) assert.ok(ids.has(id), id);
  for (const id of ['three-d', 'comms', 'control-room', 'fog-mail-assistant', 'fog-report-engine', 'fog-deploy-control']) assert.ok(!ids.has(id), id);
});

test('main owner session remains full owner and is accepted by PRIME verifier', async () => {
  const token = await issueOwnerSession(env.FOGLABS_OWNER_CODE, SESSION_SECRET);
  const verified = await verifyPrimeSession(token, env);
  assert.equal(verified?.role, 'owner');
  assert.equal(verified?.sub, env.FOGLABS_OWNER_CODE);
});


test('semi-owner token cannot access Gmail, Google Chat or issue a 3D viewer ticket', async () => {
  const registration = await onRequestPost({ request: registrationRequest('greg', SEMI_PASSWORD, '192.0.2.83'), env });
  const { sessionToken } = await registration.json();
  const makeRequest = (path, body = '{}') => new Request('https://jarvis-6c5.pages.dev' + path, {
    method: 'POST',
    headers: {
      Origin: 'https://jarvis-6c5.pages.dev',
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + sessionToken
    },
    body
  });
  const [gmail, chat, viewer] = await Promise.all([
    gmailSend({ request: makeRequest('/api/gmail/send'), env }),
    googleChatSend({ request: makeRequest('/api/google-chat/send'), env }),
    viewerTicket({ request: makeRequest('/api/owner/viewer-ticket'), env })
  ]);
  assert.equal(gmail.status, 401);
  assert.equal(chat.status, 401);
  assert.equal(viewer.status, 401);
});
