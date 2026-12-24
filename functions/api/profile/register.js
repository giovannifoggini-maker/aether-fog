import { json, isSameOriginRequest, issueOwnerSession, issueSemiOwnerSession, accountIdentityFor } from '../_shared.js';

const semiOwnerAttempts = new Map();
const SEMI_OWNER_WINDOW_MS = 15 * 60 * 1000;
const SEMI_OWNER_MAX_ATTEMPTS = 7;

function attemptState(ip, now = Date.now()) {
  if (semiOwnerAttempts.size > 1200) {
    for (const [key, value] of semiOwnerAttempts) if (now - value.startedAt > SEMI_OWNER_WINDOW_MS) semiOwnerAttempts.delete(key);
  }
  const current = semiOwnerAttempts.get(ip);
  if (!current || now - current.startedAt > SEMI_OWNER_WINDOW_MS) return { startedAt: now, failures: 0 };
  return current;
}

function constantTimeEqual(a, b) {
  const enc = new TextEncoder();
  const x = enc.encode(a), y = enc.encode(b);
  let diff = x.length ^ y.length;
  const count = Math.max(x.length, y.length);
  for (let i = 0; i < count; i++) diff |= (x[i] || 0) ^ (y[i] || 0);
  return diff === 0;
}

export async function onRequestPost({ request, env }) {
  if (!isSameOriginRequest(request)) return json({ error: 'Origine non consentita.' }, 403);
  const length = Number(request.headers.get('Content-Length') || 0);
  if (length > 4096) return json({ error: 'Richiesta troppo grande.' }, 413);
  try {
    const data = await request.json();
    const username = String(data.username || '').trim().replace(/\s+/g, ' ');
    if (username.length < 2 || username.length > 48 || /[<>\u0000-\u001f]/.test(username)) return json({ error: 'Inserisci un nome utente da 2 a 48 caratteri.' }, 400);
    const semiOwnerPassword = String(data.semiOwnerPassword || '');
    const normalizedName = username.toLocaleLowerCase('it-IT');
    const ownerCode = String(env.FOGLABS_OWNER_CODE || '').trim();
    const isSemiOwnerName = normalizedName === 'greg';
    if (isSemiOwnerName && ownerCode.toLocaleLowerCase('it-IT') === 'greg') {
      return json({ error: 'Il nome greg è riservato al profilo proprietario principale in questa configurazione.' }, 409);
    }
    if (isSemiOwnerName) {
      const ip = String(request.headers.get('CF-Connecting-IP') || 'unknown').slice(0, 100);
      const attempt = attemptState(ip);
      if (attempt.failures >= SEMI_OWNER_MAX_ATTEMPTS) return json({ error: 'Troppi tentativi. Riprova tra 15 minuti.' }, 429);
      const configuredPassword = String(env.FOGLABS_SEMI_OWNER_PASSWORD || '');
      const sessionSecret = String(env.FOGLABS_SESSION_SECRET || '');
      if (configuredPassword.length < 12 || sessionSecret.length < 32) {
        return json({ error: 'Account greg non ancora attivato: configura i Secrets FOGLABS_SEMI_OWNER_PASSWORD e FOGLABS_SESSION_SECRET su Cloudflare.' }, 503);
      }
      if (!semiOwnerPassword || !constantTimeEqual(semiOwnerPassword, configuredPassword)) {
        attempt.failures += 1; semiOwnerAttempts.set(ip, attempt);
        return json({ error: 'Password dell’account greg non corretta.' }, 403);
      }
      semiOwnerAttempts.delete(ip);
      const sessionToken = await issueSemiOwnerSession('greg', sessionSecret, configuredPassword);
      return json({ ok: true, profile: { username: 'greg', role: 'semi_owner', identity: accountIdentityFor('semi_owner', 'greg') }, sessionToken, ownerConfigured: !!String(env.FOGLABS_OWNER_CODE || '').trim() });
    }
    const isReservedOwner = !!ownerCode && username.toLocaleLowerCase('it-IT') === ownerCode.toLocaleLowerCase('it-IT');
    const claimSecret = String(data.ownerClaimSecret || '');
    const configuredClaim = String(env.FOGLABS_OWNER_CLAIM_SECRET || '');
    const isOwner = isReservedOwner && !!configuredClaim && claimSecret.length >= 32 && constantTimeEqual(claimSecret, configuredClaim);
    if (isReservedOwner && !isOwner) {
      return json({ error: 'Nome riservato. Inserisci la chiave privata di attivazione proprietario corretta.' }, 403);
    }
    if (isOwner && (!env.FOGLABS_SESSION_SECRET || String(env.FOGLABS_SESSION_SECRET).length < 32)) {
      return json({ error: 'Manca FOGLABS_SESSION_SECRET (almeno 32 caratteri) nelle variabili segrete Cloudflare.' }, 503);
    }
    const sessionToken = isOwner ? await issueOwnerSession(ownerCode, String(env.FOGLABS_SESSION_SECRET)) : '';
    const role = isOwner ? 'owner' : 'member';
    return json({ ok: true, profile: { username, role, identity: accountIdentityFor(role, username) }, sessionToken, ownerConfigured: !!ownerCode });
  } catch (error) {
    return json({ error: error?.message || 'Registrazione non riuscita.' }, 400);
  }
}
