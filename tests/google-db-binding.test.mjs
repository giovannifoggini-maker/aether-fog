import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const files = [
  'functions/api/gmail/_oauth.js',
  'functions/api/gmail/oauth/callback.js',
  'functions/api/gmail/oauth/status.js',
  'functions/api/google-chat/events.js'
];

test('Google integration endpoints use GOOGLE_DB, not the main AETHER_DB', async () => {
  for (const file of files) {
    const source = await readFile(new URL(`../${file}`, import.meta.url), 'utf8');
    assert.match(source, /env\.GOOGLE_DB/, `${file} must use GOOGLE_DB`);
    assert.doesNotMatch(source, /env\.AETHER_DB/, `${file} must not use AETHER_DB`);
  }
});
