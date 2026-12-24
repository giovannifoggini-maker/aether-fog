import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const register = await readFile(new URL('../functions/api/profile/register.js', import.meta.url), 'utf8');
const status = await readFile(new URL('../functions/api/owner/status.js', import.meta.url), 'utf8');
const shared = await readFile(new URL('../functions/api/_shared.js', import.meta.url), 'utf8');

test('account identity is determined by the verified server role', () => {
  assert.match(shared, /displayName:\s*'Giovanni'/);
  assert.match(shared, /title:\s*'Fondatore di FogLabs'/);
  assert.match(shared, /displayName:\s*'Greg'/);
  assert.match(shared, /role:\s*'semi_owner'/);
  assert.match(register, /accountIdentityFor\('semi_owner',\s*'greg'\)/);
  assert.match(register, /accountIdentityFor\(role,\s*username\)/);
  assert.match(status, /identity:\s*accountIdentityFor\(owner\.role,\s*owner\.sub\)/);
});

test('AI identity context is refreshed from an authorized server session', () => {
  assert.match(html, /async function refreshVerifiedAccountIdentity\(profile\)/);
  assert.match(html, /data\.authorized/);
  assert.match(html, /data\.owner\?\.role!==profile\.role/);
  assert.match(html, /window\.aetherEnsureAccountIdentity=async/);
  assert.match(html, /await window\.aetherEnsureAccountIdentity\?\.\(\)/);
  assert.match(html, /IDENTITÀ ACCOUNT VERIFICATA DAL SERVER/);
});

test('profile badge distinguishes Giovanni and Greg without changing login identifiers', () => {
  assert.match(html, /identity\.displayName\+' · '\+role/);
  assert.match(html, /Bentornato Giovanni/);
  assert.match(html, /Bentornato Greg/);
  assert.match(html, /const ownerName='Fog user 2024 05'/);
});
