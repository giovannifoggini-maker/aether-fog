import { json, isSameOriginRequest, verifyOwnerSession } from '../_shared.js';

function bearer(request) {
  return String(request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
}

export async function onRequestGet({ request, env }) {
  if (!isSameOriginRequest(request)) return json({ ok: false, error: 'Origine non consentita.' }, 403);
  const owner = await verifyOwnerSession(bearer(request), env);
  if (!owner) return json({ ok: false, authorized: false, error: 'Sessione proprietario non valida o scaduta.' }, 401);
  return json({
    ok: true,
    authorized: true,
    edition: 'JARVIS PRIME',
    owner: { username: owner.sub, role: 'owner' },
    sessionExpiresAt: new Date(owner.exp * 1000).toISOString(),
    services: {
      googleChatConfigured: /^https:\/\/chat\.googleapis\.com\/v1\/spaces\/[^/?#]+\/messages\?/.test(String(env.GOOGLE_CHAT_WEBHOOK_URL || '')),
      gmailConfigured: !!String(env.GMAIL_WEBHOOK_URL || ''),
      cloudMemoryBound: !!env.AETHER_DB,
      primeWorkspaceBound: !!env.AETHER_DB,
      ownerSessionValid: true
    }
  });
}
