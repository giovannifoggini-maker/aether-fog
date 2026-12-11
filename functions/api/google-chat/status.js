import { json, isSameOriginRequest, verifyOwnerSession } from '../_shared.js';

export async function onRequestGet({ request, env }) {
  if (!isSameOriginRequest(request)) return json({ error: 'Origine non consentita.' }, 403);
  const token = String(request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  const owner = await verifyOwnerSession(token, env);
  if (!owner) return json({ ok: false, authorized: false, configured: false, error: 'Profilo proprietario non autorizzato o sessione scaduta.' }, 401);
  const url = String(env.GOOGLE_CHAT_WEBHOOK_URL || '');
  const configured = /^https:\/\/chat\.googleapis\.com\/v1\/spaces\/[^/?#]+\/messages\?/.test(url) && url.length < 2048;
  return json({ ok: true, authorized: true, configured, provider: 'Google Chat incoming webhook' });
}
