// AETHER 5.4.0 — optional Cloudflare Access protection.
let keyCache = { expiresAt: 0, keys: [] };

function json(data, status = 401) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}
function decodeBase64Url(value) {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - value.length % 4) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}
function decodeJsonPart(value) {
  return JSON.parse(new TextDecoder().decode(decodeBase64Url(value)));
}
async function getKeys(teamDomain) {
  if (keyCache.expiresAt > Date.now() && keyCache.keys.length) return keyCache.keys;
  const response = await fetch(`https://${teamDomain}/cdn-cgi/access/certs`, {
    headers: { 'Accept': 'application/json' }, cf: { cacheTtl: 300, cacheEverything: true }
  });
  if (!response.ok) throw new Error('Impossibile recuperare le chiavi pubbliche Cloudflare Access.');
  const data = await response.json();
  if (!Array.isArray(data.keys) || !data.keys.length) throw new Error('Chiavi Cloudflare Access non valide.');
  keyCache = { expiresAt: Date.now() + 5 * 60 * 1000, keys: data.keys };
  return keyCache.keys;
}
async function verifyAccessJwt(token, teamDomain, audience) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) throw new Error('Token Cloudflare Access mancante o non valido.');
  const header = decodeJsonPart(parts[0]);
  const payload = decodeJsonPart(parts[1]);
  if (header.alg !== 'RS256' || !header.kid) throw new Error('Algoritmo JWT non supportato.');
  if (payload.iss !== `https://${teamDomain}`) throw new Error('Issuer Cloudflare Access non valido.');
  const aud = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!aud.includes(audience)) throw new Error('Audience Cloudflare Access non valida.');
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(payload.exp) || payload.exp <= now) throw new Error('Sessione Cloudflare Access scaduta.');
  if (payload.nbf && payload.nbf > now + 30) throw new Error('Sessione Cloudflare Access non ancora valida.');
  if (payload.iat && payload.iat > now + 60) throw new Error('Data del token Cloudflare Access non valida.');
  if (typeof payload.sub !== 'string' || !payload.sub) throw new Error('Identità Cloudflare Access non valida.');
  const keys = await getKeys(teamDomain);
  const jwk = keys.find(item => item.kid === header.kid && item.kty === 'RSA');
  if (!jwk) { keyCache.expiresAt = 0; throw new Error('Chiave JWT Cloudflare Access non trovata. Ricarica la pagina.'); }
  const publicKey = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const signature = decodeBase64Url(parts[2]);
  const data = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
  const valid = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', publicKey, signature, data);
  if (!valid) throw new Error('Firma del token Cloudflare Access non valida.');
  return payload;
}

export async function onRequest(context) {
  const { request, env, next } = context;
  const teamDomain = String(env.CF_ACCESS_TEAM_DOMAIN || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
  const audience = String(env.CF_ACCESS_AUD || '').trim();
  if (!teamDomain && !audience) {
    context.data = context.data || {};
    return next();
  }
  if (!teamDomain || !audience) return json({ error: 'Configurazione Cloudflare Access incompleta: imposta entrambi i parametri oppure lasciali entrambi vuoti.' }, 503);
  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token) return json({ error: 'Accesso richiesto. Apri AETHER dal dominio protetto.' }, 401);
  try {
    const identity = await verifyAccessJwt(token, teamDomain, audience);
    context.data = context.data || {};
    context.data.aetherUser = { sub: identity.sub, email: typeof identity.email === 'string' ? identity.email : '' };
    return await next();
  } catch (error) {
    return json({ error: error?.message || 'Sessione Cloudflare Access non valida.' }, 401);
  }
}
