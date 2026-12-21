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
  assert.match(api, /MAX_FRAME_CHARS/);
});

test('desktop accepts remote phone image as explicit AI snapshot source', () => {
  assert.match(html, /captureVisionSnapshot\(lastRemotePhoneImageEl/);
  assert.match(html, /drawRemotePhoneDetections\(img,detections\)/);
});
