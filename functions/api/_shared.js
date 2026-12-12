export function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extraHeaders }
  });
}

export function userId(context) {
  const id = context.data?.aetherUser?.sub;
  if (typeof id !== 'string' || !id) throw new Error('Sessione Cloudflare Access non disponibile.');
  return id;
}

export function cleanMemory(items, limit = 80) {
  if (!Array.isArray(items)) return [];
  const result = [];
  let total = 0;
  for (const item of items.slice(-limit)) {
    if (!item || !['user', 'assistant'].includes(item.role) || typeof item.content !== 'string') continue;
    const content = item.content.trim().slice(0, 12000);
    if (!content || total + content.length > 450000) break;
    result.push({ role: item.role, content });
    total += content.length;
  }
  return result;
}


function base64UrlEncode(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}
function base64UrlDecode(value) {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - value.length % 4) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}
export function isSameOriginRequest(request) {
  const origin = request.headers.get('Origin');
  if (!origin) return true; // Bearer token still protects state-changing operations.
  try { return new URL(origin).origin === new URL(request.url).origin; }
  catch { return false; }
}
export async function issueOwnerSession(username, secret, now = Date.now()) {
  if (typeof secret !== 'string' || secret.length < 32) throw new Error('FOGLABS_SESSION_SECRET deve contenere almeno 32 caratteri.');
  const payload = { sub: String(username).slice(0, 48), role: 'owner', iat: Math.floor(now / 1000), exp: Math.floor(now / 1000) + 60 * 60 * 24 * 30 };
  const encoded = base64UrlEncode(new TextEncoder().encode(JSON.stringify(payload)));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(encoded)));
  return encoded + '.' + base64UrlEncode(signature);
}
export async function verifyOwnerSession(token, env, now = Date.now()) {
  const secret = String(env.FOGLABS_SESSION_SECRET || '');
  const ownerCode = String(env.FOGLABS_OWNER_CODE || '').trim();
  if (!secret || secret.length < 32 || !ownerCode) return null;
  const parts = String(token || '').split('.');
  if (parts.length !== 2) return null;
  try {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
    const valid = await crypto.subtle.verify('HMAC', key, base64UrlDecode(parts[1]), new TextEncoder().encode(parts[0]));
    if (!valid) return null;
    const payload = JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[0])));
    if (payload.role !== 'owner' || typeof payload.sub !== 'string' || payload.sub !== ownerCode || !Number.isFinite(payload.exp) || payload.exp <= Math.floor(now / 1000)) return null;
    if (payload.iat && payload.iat > Math.floor(now / 1000) + 60) return null;
    return payload;
  } catch { return null; }
}


// A 3D viewer ticket is a short-lived capability issued only after a normal
// owner session has been verified. It avoids relying on cross-tab/localStorage
// state inside the standalone viewer page.
export async function issueOwnerViewerTicket(owner, secret, now = Date.now()) {
  if (!owner || owner.role !== 'owner' || typeof owner.sub !== 'string' || !owner.sub) {
    throw new Error('Sessione proprietario non valida per il visualizzatore 3D.');
  }
  if (typeof secret !== 'string' || secret.length < 32) {
    throw new Error('FOGLABS_SESSION_SECRET non configurato correttamente.');
  }
  const issuedAt = Math.floor(now / 1000);
  const payload = {
    sub: owner.sub,
    role: 'owner',
    purpose: 'viewer3d',
    iat: issuedAt,
    exp: issuedAt + 120,
    nonce: base64UrlEncode(crypto.getRandomValues(new Uint8Array(16)))
  };
  const encoded = base64UrlEncode(new TextEncoder().encode(JSON.stringify(payload)));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(encoded)));
  return encoded + '.' + base64UrlEncode(signature);
}

export async function verifyOwnerViewerTicket(token, env, now = Date.now()) {
  const secret = String(env.FOGLABS_SESSION_SECRET || '');
  const ownerCode = String(env.FOGLABS_OWNER_CODE || '').trim();
  if (secret.length < 32 || !ownerCode) return null;
  const parts = String(token || '').split('.');
  if (parts.length !== 2 || parts[0].length > 1800 || parts[1].length > 256) return null;
  try {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
    const valid = await crypto.subtle.verify('HMAC', key, base64UrlDecode(parts[1]), new TextEncoder().encode(parts[0]));
    if (!valid) return null;
    const payload = JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[0])));
    const nowSeconds = Math.floor(now / 1000);
    if (payload.role !== 'owner' || payload.purpose !== 'viewer3d' || payload.sub !== ownerCode || !Number.isFinite(payload.exp) || payload.exp <= nowSeconds || !Number.isFinite(payload.iat) || payload.iat > nowSeconds + 30 || payload.exp - payload.iat > 120 || typeof payload.nonce !== 'string') return null;
    return payload;
  } catch { return null; }
}
