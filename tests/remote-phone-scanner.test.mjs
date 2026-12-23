import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const html = await readFile(new URL('index.html', root), 'utf8');
const phone = await readFile(new URL('phone-camera.html', root), 'utf8');
const api = await readFile(new URL('functions/api/owner/remote-camera.js', root), 'utf8');

test('phone scanner UI exposes secure pairing and explicit shutter', () => {
  assert.match(phone, /getUserMedia/);
  assert.match(phone, /SCATTA E INVIA/);
  assert.match(phone, /SCANSIONE AUTOMATICA/);
  assert.match(phone, /X-Remote-Camera-Token/);
});

test('remote scanner endpoint supports owner pair, phone status, frame upload and close', () => {
  for (const token of ["action === 'create'", "action === 'join'", "action === 'frame'", "action === 'phone-status'", "action === 'phone-close'", "action === 'close'"]) assert.ok(api.includes(token), token);
  assert.match(api, /pair_code_hash=NULL,phone_token_hash/);
  assert.match(api, /MAX_IMAGE_CHARS/);
  assert.match(api, /MAX_VIDEO_CHARS/);
  assert.match(api, /action === 'review'/);
  assert.match(api, /frame_mime_type/);
});

test('desktop accepts remote phone image as explicit AI snapshot source', () => {
  assert.match(html, /captureVisionSnapshot\(lastRemotePhoneImageEl/);
  assert.match(html, /drawRemotePhoneDetections\(img,detections\)/);
});

test('phone offers explicit visible video-only rolling buffer and retained clips', () => {
  assert.match(phone, /id=\"liveBuffer\"/);
  assert.match(phone, /id=\"recordingPill\"/);
  assert.match(phone, /id=\"retainedClips\"/);
  assert.match(phone, /audio:false/);
  assert.match(phone, /MediaRecorder/);
  assert.match(phone, /videoBitsPerSecond/);
  assert.match(phone, /VIDEO ONLY · AUDIO OFF/);
  assert.match(phone, /data:'\+mime\+';base64,/);
});

test('FOG LAB 3D exploded-view workspace and video analysis are integrated', async () => {
  const workspace = await readFile(new URL('prime-workspace.js', root), 'utf8');
  assert.match(workspace, /renderFogLabXray/);
  assert.match(workspace, /foglab-xray/);
  assert.match(workspace, /OSCILLOSCOPE VIEW/);
  assert.match(workspace, /measurement_basis/);
  assert.match(html, /remotePhoneAutoReview/);
  assert.match(html, /receiveRemotePhoneClip/);
  assert.match(html, /saveRemoteImportantEvent/);
});
