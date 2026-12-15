import test from 'node:test';
import assert from 'node:assert/strict';
import { makeOAuthState, verifyOAuthState, encryptToken, decryptToken, sameOrigin } from '../functions/api/gmail/_oauth.js';

const env={FOGLABS_SESSION_SECRET:'test-session-secret-with-more-than-thirty-two-characters',GOOGLE_TOKEN_ENCRYPTION_KEY:'test-encryption-key-with-more-than-thirty-two-characters'};

test('Gmail OAuth state is signed, purpose-bound, and verifies',async()=>{
  const state=await makeOAuthState({sub:'Fog user 2024 05'},env);
  const decoded=await verifyOAuthState(state,env);
  assert.equal(decoded.sub,'Fog user 2024 05');
  assert.equal(decoded.purpose,'gmail-oauth');
  assert.equal(await verifyOAuthState(state+'.tamper',env),null);
  assert.equal(await verifyOAuthState(state,{FOGLABS_SESSION_SECRET:'wrong-secret-that-is-also-long-enough-to-pass'}),null);
});

test('Gmail refresh token encryption round-trips and uses randomized ciphertext',async()=>{
  const token='refresh-token-secret-example';
  const one=await encryptToken(token,env);
  const two=await encryptToken(token,env);
  assert.notEqual(one,two);
  assert.equal(await decryptToken(one,env),token);
  await assert.rejects(()=>decryptToken(one,{GOOGLE_TOKEN_ENCRYPTION_KEY:'different-key-that-is-also-long-enough'}));
});


test('Gmail same-origin guard accepts same-origin browser GET without Origin when Fetch Metadata confirms it',()=>{
  const req=new Request('https://jarvis-6c5.pages.dev/api/gmail/oauth/status',{headers:{'Sec-Fetch-Site':'same-origin'}});
  assert.equal(sameOrigin(req),true);
});

test('Gmail same-origin guard accepts a same-origin Referer fallback',()=>{
  const req=new Request('https://jarvis-6c5.pages.dev/api/gmail/oauth/status',{headers:{Referer:'https://jarvis-6c5.pages.dev/'} });
  assert.equal(sameOrigin(req),true);
});

test('Gmail same-origin guard rejects cross-origin requests',()=>{
  const originReq=new Request('https://jarvis-6c5.pages.dev/api/gmail/oauth/start',{headers:{Origin:'https://evil.example'}});
  const fetchSiteReq=new Request('https://jarvis-6c5.pages.dev/api/gmail/oauth/status',{headers:{'Sec-Fetch-Site':'cross-site'}});
  const unknownReq=new Request('https://jarvis-6c5.pages.dev/api/gmail/oauth/status');
  assert.equal(sameOrigin(originReq),false);
  assert.equal(sameOrigin(fetchSiteReq),false);
  assert.equal(sameOrigin(unknownReq),false);
});
