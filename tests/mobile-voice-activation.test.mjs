import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { onRequestGet, onRequestPost } from '../functions/api/ai/transcribe.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('mobile devices never start native SpeechRecognition; they use the in-page recorder', () => {
  assert.match(html, /recognitionSupported=!mobileInPageVoiceMode&&!!\(window\.SpeechRecognition\|\|window\.webkitSpeechRecognition\)/);
  assert.match(html, /const mobileInPageVoiceMode=isMobileDevice\(\)/);
  const mobileActivation = html.slice(html.indexOf('async function activate(){'), html.indexOf('function deactivate(){'));
  assert.match(mobileActivation, /if\(!recognitionSupported\)\{/);
  assert.match(html, /IN-PAGE MIC \/ CLOUD STT/);
  assert.match(html, /Non viene avviata né simulata alcuna chiamata/);
});

test('mobile capture uses a plain microphone input without communication DSP', () => {
  const start = html.slice(html.indexOf('async function startMobileRecorderCapture(){'), html.indexOf('function stopMobileRecorderCapture('));
  assert.match(start, /echoCancellation:false/);
  assert.match(start, /noiseSuppression:false/);
  assert.match(start, /autoGainControl:false/);
  assert.match(start, /navigator\.mediaDevices\.getUserMedia\(\{audio:\{/);
  assert.doesNotMatch(start, /RTCPeerConnection|mediaDevices\.getDisplayMedia/);
});

test('legacy mobile speech fallback remains guarded if a browser changes capabilities at runtime', () => {
  assert.match(html, /let mobileSpeechStartedOnce=false/);
  assert.match(html, /if\(isMobileDevice\(\)\)mobileSpeechStartedOnce=true/);
  const handler = html.slice(html.indexOf('recognition.onerror=event=>'), html.indexOf('recognition.onend=()=>'));
  assert.match(handler, /isMobileDevice\(\)&&mobileSpeechStartedOnce&&enableMobileRecorderFallback/);
  assert.match(handler, /if\(enableMobileRecorderFallback\('Il servizio vocale integrato non riesce ad aprire il microfono\.'\)\)return/);
});

test('legacy mobile speech fallback has a bounded network retry path', () => {
  const handler = html.slice(html.indexOf('recognition.onerror=event=>'), html.indexOf('recognition.onend=()=>'));
  assert.match(handler, /if\(isMobileDevice\(\)\)\{\s*mobileSpeechServiceFailures\+\+;/);
  assert.match(handler, /mobileSpeechServiceFailures>=2&&enableMobileRecorderFallback/);
  const onstart = html.slice(html.indexOf('recognition.onstart=()=>'), html.indexOf('recognition.onresult=event=>'));
  assert.doesNotMatch(onstart, /mobileSpeechServiceFailures=0/);
  const onresult = html.slice(html.indexOf('recognition.onresult=event=>'), html.indexOf('recognition.onerror=event=>'));
  assert.match(onresult, /mobileSpeechServiceFailures=0/);
});

test('mobile tap-to-talk starts recording immediately after microphone permission without waiting for profile or STT status fetch', () => {
  const start = html.slice(html.indexOf('async function startMobileRecorderCapture(){'), html.indexOf('function stopMobileRecorderCapture('));
  const gestureUnlock = start.indexOf('preopenedVadContext=new AC()');
  const microphone = start.indexOf('navigator.mediaDevices.getUserMedia');
  const recorderStart = start.indexOf('mobileRecorder.start(250)');
  assert.ok(gestureUnlock >= 0 && gestureUnlock < microphone);
  assert.ok(microphone >= 0 && microphone < recorderStart);
  assert.doesNotMatch(start, /loadRemoteAIProfile\(|apiRequest\('\/api\/ai\/transcribe'\)/);
  assert.match(start, /startMobileVad\(mobileRecorderStream,preopenedVadContext\)/);
});

test('unsupported mobile browsers preflight STT availability without blocking voice activation', () => {
  const check = html.slice(html.indexOf('async function checkMobileSttAvailability(){'), html.indexOf('function createRecognition(){'));
  assert.match(check, /loadRemoteAIProfile\(\)/);
  assert.match(check, /apiRequest\('\/api\/ai\/transcribe'\)/);
  assert.match(check, /MICROFONO DISPONIBILE, MA MANCA LA TRASCRIZIONE/);
  const activate = html.slice(html.indexOf('async function activate(){'), html.indexOf('function deactivate(){'));
  const mobileFallback = activate.slice(activate.indexOf('if(!recognitionSupported){'), activate.indexOf('if(isMobileDevice()){'));
  assert.match(mobileFallback, /void checkMobileSttAvailability\(\)/);
  assert.doesNotMatch(mobileFallback, /await checkMobileSttAvailability\(\)/);
});

test('mobile browser fallback is tap-toggle with silence-based automatic send', () => {
  assert.match(html, /TOCCA PER PARLARE/);
  assert.match(html, /TOCCA PER INVIARE/);
  assert.match(html, /now-mobileVadLastSpeechAt>=1250/);
  assert.match(html, /pushBtn\.addEventListener\('click'/);
  assert.match(html, /Workers AI/);
});

test('mobile recorder no longer blocks activation on AI Horde or missing provider API key', () => {
  const activateBlock = html.slice(html.indexOf('async function activate(){'), html.indexOf('function deactivate(){'));
  assert.doesNotMatch(activateBlock, /profile\.provider\)\|\|!profile\.api_key/);
  assert.match(activateBlock, /enabled=true;pausedForReply=false/);
});

test('transcription status reports whether an AI binding is available', async () => {
  const available = await onRequestGet({ env: { AI: { run: async () => ({ text: 'ok' }) } } });
  const absent = await onRequestGet({ env: {} });
  assert.equal((await available.json()).cloudflareWorkersAIAvailable, true);
  assert.equal((await absent.json()).cloudflareWorkersAIAvailable, false);
});

test('Cloudflare Whisper transcription works without exposing a provider key', async () => {
  const form = new FormData();
  form.append('provider', 'cloudflare');
  form.append('audio', new Blob([new Uint8Array(2048).fill(7)], { type: 'audio/webm' }), 'voice.webm');
  let called = false;
  const request = new Request('https://jarvis.test/api/ai/transcribe', {
    method: 'POST', headers: { Origin: 'https://jarvis.test' }, body: form,
  });
  const response = await onRequestPost({
    request,
    env: { AI: { run: async (model, options) => {
      called = true;
      assert.equal(model, '@cf/openai/whisper-large-v3-turbo');
      assert.equal(options.language, 'it');
      assert.equal(options.task, 'transcribe');
      assert.equal(typeof options.audio, 'string');
      return { text: 'Jarvis attiva il microfono' };
    } } },
  });
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(called, true);
  assert.equal(data.text, 'Jarvis attiva il microfono');
});

test('Cloudflare fallback explains missing AI binding and rejects cross-origin requests', async () => {
  const form = new FormData();
  form.append('provider', 'cloudflare');
  form.append('audio', new Blob([new Uint8Array(2048).fill(7)], { type: 'audio/webm' }), 'voice.webm');
  const noBinding = await onRequestPost({ request: new Request('https://jarvis.test/api/ai/transcribe', { method: 'POST', headers: { Origin: 'https://jarvis.test' }, body: form }), env: {} });
  assert.equal(noBinding.status, 503);
  const otherForm = new FormData();
  otherForm.append('provider', 'cloudflare');
  otherForm.append('audio', new Blob([new Uint8Array(2048).fill(7)], { type: 'audio/webm' }), 'voice.webm');
  const crossOrigin = await onRequestPost({ request: new Request('https://jarvis.test/api/ai/transcribe', { method: 'POST', headers: { Origin: 'https://evil.test' }, body: otherForm }), env: { AI: { run: async () => ({ text: 'bad' }) } } });
  assert.equal(crossOrigin.status, 403);
});
