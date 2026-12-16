import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const eventSource = await readFile(new URL('../functions/api/google-chat/events.js', import.meta.url), 'utf8');
const profileSource = await readFile(new URL('../functions/api/google-chat/ai-profile.js', import.meta.url), 'utf8');
const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');

test('Google Chat uses the encrypted active AETHER provider, not a separate Groq Secret', () => {
  assert.match(eventSource, /FROM google_chat_ai_profile/);
  assert.match(eventSource, /decryptToken\(row\.profile_enc, env\)/);
  assert.doesNotMatch(eventSource, /JARVIS_CHAT_AI_API_KEY|GROQ_API_KEY/);
  assert.match(profileSource, /encryptToken\(JSON\.stringify\(profile\), env\)/);
  assert.match(profileSource, /verifyOwnerSession/);
});

test('Direct messages are answered without a Jarvis keyword; group spaces require mention or an existing thread', () => {
  assert.match(eventSource, /space\.singleUserBotDm === true/);
  assert.match(eventSource, /space\.spaceType === 'DIRECT_MESSAGE'/);
  assert.match(eventSource, /if \(!isDirectMessage && type !== 'APP_COMMAND' && !mentioned && !\(originalThreadName && knownThread\)\)/);
});

test('Google Chat AI profile reuses the existing encryption key and separate Google D1 binding', () => {
  assert.match(profileSource, /env\.GOOGLE_DB/);
  assert.match(profileSource, /GOOGLE_TOKEN_ENCRYPTION_KEY/);
  assert.match(profileSource, /google_chat_ai_profile/);
});

test('AETHER syncs the selected cloud provider only for an owner session', () => {
  assert.match(html, /syncGoogleChatAIProfile/);
  assert.match(html, /['"]Authorization['"]\s*:\s*['"]Bearer ['"]\s*\+\s*owner\.sessionToken/);
  assert.match(html, /\/api\/google-chat\/ai-profile/);
});

test('AI profile synchronization listener stays inside the AETHER provider scope', () => {
  assert.match(html, /window\.addEventListener\('aether:profile-updated',[\s\S]{0,260}loadRemoteAIProfile\(true\)/);
  assert.match(html, /window\.addEventListener\('aether:profile-updated',\(\)=>\{\s*verifyPromise=verifyOwnerSession\(\);\s*void verifyPromise\.finally/);
});

test('Gemini remains eligible as the active cloud provider for Google Chat sync', () => {
  assert.doesNotMatch(html, /if\(active===['\"]gemini['\"]\)\{active=['\"]local_qwen/);
  assert.match(html, /const preferred=\['aihorde','groq','openai','gemini'/);
});
