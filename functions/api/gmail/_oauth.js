import { json, verifyOwnerSession } from '../_shared.js';

export function ownerFromRequest(request, env) {
  const token = String(request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  return verifyOwnerSession(token, env);
}
export function sameOrigin(request) {
  // Browsers commonly omit the Origin header on same-origin GET requests.
  // Prefer Origin when present; otherwise validate Fetch Metadata, then Referer.
  const targetOrigin = new URL(request.url).origin;
  const origin = request.headers.get('Origin');
  if (origin) {
    try { return new URL(origin).origin === targetOrigin; } catch { return false; }
  }
  const fetchSite = request.headers.get('Sec-Fetch-Site');
  if (fetchSite) return fetchSite === 'same-origin';
  const referer = request.headers.get('Referer');
  if (referer) {
    try { return new URL(referer).origin === targetOrigin; } catch { return false; }
  }
  // No trustworthy browser-origin metadata: reject rather than infer trust.
  return false;
}
export function gmailConfig(env) {
  const id = String(env.GOOGLE_OAUTH_CLIENT_ID || '');
  const secret = String(env.GOOGLE_OAUTH_CLIENT_SECRET || '');
  const redirect = String(env.GOOGLE_OAUTH_REDIRECT_URI || '');
  if (!id || !secret || !redirect) throw new Error('Configura GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET e GOOGLE_OAUTH_REDIRECT_URI nei Secrets Cloudflare.');
  if (redirect !== new URL('/api/gmail/oauth/callback', 'https://jarvis-6c5.pages.dev').href && !/^https:\/\/[^/]+\/api\/gmail\/oauth\/callback$/.test(redirect)) {
    throw new Error('GOOGLE_OAUTH_REDIRECT_URI deve essere l’endpoint HTTPS /api/gmail/oauth/callback del dominio pubblicato.');
  }
  return { id, secret, redirect };
}
function b64u(bytes) {
  let s=''; for (const b of bytes) s+=String.fromCharCode(b);
  return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function unb64u(value) {
  const v=String(value).replace(/-/g,'+').replace(/_/g,'/');
  const raw=atob(v+'='.repeat((4-v.length%4)%4));
  return Uint8Array.from(raw,c=>c.charCodeAt(0));
}
async function sign(value, secret) {
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return b64u(new Uint8Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(value))));
}
export async function makeOAuthState(owner, env) {
  const secret=String(env.FOGLABS_SESSION_SECRET||'');
  if(secret.length<32) throw new Error('FOGLABS_SESSION_SECRET non configurato.');
  const payload=b64u(new TextEncoder().encode(JSON.stringify({sub:owner.sub,purpose:'gmail-oauth',iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+600,nonce:b64u(crypto.getRandomValues(new Uint8Array(18)))})));
  return payload+'.'+await sign(payload,secret);
}
export async function verifyOAuthState(state, env) {
  const [payload,signature,...extra]=String(state||'').split('.');
  if(!payload||!signature||extra.length) return null;
  const secret=String(env.FOGLABS_SESSION_SECRET||'');
  if(secret.length<32) return null;
  const expected=await sign(payload,secret);
  if(expected.length!==signature.length) return null;
  let diff=0; for(let i=0;i<expected.length;i++) diff|=expected.charCodeAt(i)^signature.charCodeAt(i);
  if(diff) return null;
  try {
    const data=JSON.parse(new TextDecoder().decode(unb64u(payload)));
    const now=Math.floor(Date.now()/1000);
    if(data.purpose!=='gmail-oauth'||typeof data.sub!=='string'||!data.sub||!Number.isFinite(data.exp)||data.exp<=now||data.iat>now+30) return null;
    return data;
  } catch { return null; }
}
async function encryptionKey(env) {
  const raw=String(env.GOOGLE_TOKEN_ENCRYPTION_KEY||'');
  if(raw.length<32) throw new Error('GOOGLE_TOKEN_ENCRYPTION_KEY deve contenere almeno 32 caratteri.');
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw));
  return crypto.subtle.importKey('raw',digest,{name:'AES-GCM'},false,['encrypt','decrypt']);
}
export async function encryptToken(value, env) {
  const key=await encryptionKey(env),iv=crypto.getRandomValues(new Uint8Array(12));
  const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(value));
  return b64u(new Uint8Array([...iv,...new Uint8Array(cipher)]));
}
export async function decryptToken(value, env) {
  const bytes=unb64u(value),iv=bytes.slice(0,12),cipher=bytes.slice(12);
  const key=await encryptionKey(env);
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv},key,cipher);
  return new TextDecoder().decode(plain);
}
export async function getRefreshToken(owner, env) {
  if(!env.GOOGLE_DB) throw new Error('Database D1 GOOGLE_DB non collegato. Applica la migrazione 0003_google_integrations.sql.');
  const row=await env.GOOGLE_DB.prepare('SELECT refresh_token_enc FROM google_oauth_tokens WHERE owner_id = ?').bind(owner.sub).first();
  if(!row?.refresh_token_enc) throw new Error('Gmail non è ancora collegato. Premi COLLEGA GMAIL API.');
  return decryptToken(row.refresh_token_enc,env);
}
export async function accessToken(owner, env) {
  const {id,secret}=gmailConfig(env);
  const refresh=await getRefreshToken(owner,env);
  const response=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:id,client_secret:secret,refresh_token:refresh,grant_type:'refresh_token'})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok||!data.access_token) throw new Error('Impossibile rinnovare il token Gmail. Ricollega l’account Google.');
  return data.access_token;
}
export async function gmailFetch(owner,env,path,init={}) {
  const token=await accessToken(owner,env);
  const response=await fetch('https://gmail.googleapis.com/gmail/v1/users/me/'+path,{...init,headers:{Authorization:'Bearer '+token,Accept:'application/json',...(init.headers||{})}});
  const raw=await response.text();
  let data={}; try{data=raw?JSON.parse(raw):{};}catch{}
  if(!response.ok) throw new Error(String(data?.error?.message||`Gmail API HTTP ${response.status}`).slice(0,400));
  return data;
}
export function errorPage(message, ok=false) {
  const safe=String(message||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  return new Response(`<!doctype html><html lang="it"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Gmail · AETHER</title><body style="font:16px system-ui;background:#090b10;color:#edf2f7;display:grid;place-items:center;min-height:100vh"><main style="max-width:560px;padding:32px;border:1px solid #394150;border-radius:18px"><h1>${ok?'Gmail collegato':'Collegamento Gmail non riuscito'}</h1><p>${safe}</p><p>Puoi chiudere questa scheda e tornare ad AETHER.</p></main></body></html>`,{status:ok?200:400,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
}
