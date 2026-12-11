import { json, isSameOriginRequest, issueOwnerSession } from '../_shared.js';

export async function onRequestPost({ request, env }) {
  if (!isSameOriginRequest(request)) return json({ error: 'Origine non consentita.' }, 403);
  const length = Number(request.headers.get('Content-Length') || 0);
  if (length > 4096) return json({ error: 'Richiesta troppo grande.' }, 413);
  try {
    const data = await request.json();
    const username = String(data.username || '').trim().replace(/\s+/g, ' ');
    if (username.length < 2 || username.length > 48 || /[<>\u0000-\u001f]/.test(username)) return json({ error: 'Inserisci un nome utente da 2 a 48 caratteri.' }, 400);
    const ownerCode = String(env.FOGLABS_OWNER_CODE || '').trim();
    const isOwner = !!ownerCode && username.toLocaleLowerCase('it-IT') === ownerCode.toLocaleLowerCase('it-IT');
    if (isOwner && (!env.FOGLABS_SESSION_SECRET || String(env.FOGLABS_SESSION_SECRET).length < 32)) {
      return json({ error: 'Il codice proprietario è riconosciuto, ma manca FOGLABS_SESSION_SECRET (almeno 32 caratteri) nelle variabili segrete Cloudflare.' }, 503);
    }
    const sessionToken = isOwner ? await issueOwnerSession(ownerCode, String(env.FOGLABS_SESSION_SECRET)) : '';
    return json({ ok: true, profile: { username, role: isOwner ? 'owner' : 'member' }, sessionToken, ownerConfigured: !!ownerCode });
  } catch (error) {
    return json({ error: error?.message || 'Registrazione non riuscita.' }, 400);
  }
}
