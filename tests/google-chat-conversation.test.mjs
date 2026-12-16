import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const eventSource = await readFile(new URL('../functions/api/google-chat/events.js', import.meta.url), 'utf8');
const profileSource = await readFile(new URL('../functions/api/google-chat/ai-profile.js', import.meta.url), 'utf8');
const workerSource = await readFile(new URL('../workers/google-chat-consumer/src/index.js', import.meta.url), 'utf8');
const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');

test('Google Chat Pages endpoint enqueues jobs and does not wait synchronously for AI Horde', () => {
  assert.match(eventSource, /env\.GOOGLE_CHAT_QUEUE\.send\(\{ jobId \}\)/);
  assert.match(eventSource, /Richiesta ricevuta/);
  assert.doesNotMatch(eventSource, /23500|callProvider\(/);
});

test('Google Chat async consumer reuses the encrypted AETHER AI profile without a second AI key', () => {
  assert.match(workerSource, /FROM google_chat_ai_profile/);
  assert.match(workerSource, /GOOGLE_TOKEN_ENCRYPTION_KEY/);
  assert.match(workerSource, /decryptProfile\(row\.profile_enc, env\)/);
  assert.doesNotMatch(workerSource, /JARVIS_CHAT_AI_API_KEY|GROQ_API_KEY/);
  assert.match(profileSource, /encryptToken\(JSON\.stringify\(profile\), env\)/);
  assert.match(profileSource, /verifyOwnerSession/);
});

test('AI Horde uses its native async chat route and persists the request ID before polling', () => {
  assert.match(workerSource, /generate\/chat\/async/);
  assert.match(workerSource, /generate\/chat\/status/);
  assert.match(workerSource, /operation_key: job\.job_id/);
  assert.match(workerSource, /horde_request_id: hordeRequestId/);
  assert.match(workerSource, /pollHordeChatOnce/);
  assert.match(workerSource, /message\.retry\(\{ delaySeconds: HORDE_RETRY_DELAY_SECONDS \}\)/);
  assert.doesNotMatch(workerSource, /MAX_HORDE_WAIT_MS|HORDE_POLL_MS|await sleep\(/);
});

test('Async Google Chat replies use service-account app authentication and an idempotent requestId', () => {
  assert.match(workerSource, /GOOGLE_CHAT_SENDER_SERVICE_ACCOUNT_JSON/);
  assert.match(workerSource, /https:\/\/www\.googleapis\.com\/auth\/chat\.bot/);
  assert.match(workerSource, /spaces\.messages/);
  assert.match(workerSource, /searchParams\.set\('requestId', job\.job_id\)/);
});

test('Direct messages are answered without a Jarvis keyword; group spaces require mention or a thread', () => {
  assert.match(eventSource, /singleUserBotDm === true/);
  assert.match(eventSource, /space\?\.spaceType === 'DIRECT_MESSAGE'/);
  assert.match(eventSource, /if \(!direct && type !== 'APP_COMMAND' && !mentioned && !originalThreadName\)/);
});

test('Google Chat AI profile uses the separate GOOGLE_DB binding and existing encryption key', () => {
  assert.match(profileSource, /env\.GOOGLE_DB/);
  assert.match(profileSource, /GOOGLE_TOKEN_ENCRYPTION_KEY/);
  assert.match(profileSource, /google_chat_ai_profile/);
  assert.match(workerSource, /env\.GOOGLE_DB/);
});

test('AETHER syncs the selected cloud provider only for an owner session', () => {
  assert.match(html, /syncGoogleChatAIProfile/);
  assert.match(html, /['"]Authorization['"]\s*:\s*['"]Bearer ['"]\s*\+\s*owner\.sessionToken/);
  assert.match(html, /\/api\/google-chat\/ai-profile/);
});

test('AI Horde remains an eligible active cloud provider in AETHER', () => {
  assert.match(html, /const preferred=\['aihorde','groq','openai','gemini'/);
});

test('AI Horde native chat request converts user text into the documented text content-part format', async () => {
  const { hordeCompatibleMessages } = await import('../workers/google-chat-consumer/src/index.js');
  const result = hordeCompatibleMessages([
    { role: 'system', content: 'System prompt' },
    { role: 'user', content: 'Ciao JARVIS' },
    { role: 'assistant', content: 'Ciao!' }
  ]);
  assert.deepEqual(result, [
    { role: 'system', content: 'System prompt' },
    { role: 'user', content: [{ type: 'text', text: 'Ciao JARVIS' }] },
    { role: 'assistant', content: 'Ciao!' }
  ]);
});
