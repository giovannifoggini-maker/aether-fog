import { json, isSameOriginRequest, issueOwnerSession } from '../_shared.js';

function constantTimeEqual(a, b) {
  const enc = new TextEncoder();
  const x = enc.encode(a), y = enc.encode(b);
  if (x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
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
    const ownerCode = String(env.FOGLABS_OWNER_CODE || '').trim();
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
    return json({ ok: true, profile: { username, role: isOwner ? 'owner' : 'member' }, sessionToken, ownerConfigured: !!ownerCode });
  } catch (error) {
    return json({ error: error?.message || 'Registrazione non riuscita.' }, 400);
  }
}
