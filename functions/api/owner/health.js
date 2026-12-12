import { json, isSameOriginRequest, verifyOwnerSession } from '../_shared.js';

export async function onRequestGet({ request, env }) {
  if (!isSameOriginRequest(request)) return json({ ok: false, error: 'Origine non consentita.' }, 403);
  const token = String(request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
  const owner = await verifyOwnerSession(token, env);
  if (!owner) return json({ ok: false, authorized: false, error: 'Accesso PRIME negato.' }, 401);
  const googleChatConfigured = /^https:\/\/chat\.googleapis\.com\/v1\/spaces\/[^/?#]+\/messages\?/.test(String(env.GOOGLE_CHAT_WEBHOOK_URL || ''));
  const checks = [
    { id: 'owner-auth', label: 'Autenticazione proprietario', state: 'ok', detail: 'Token HMAC valido lato server.' },
    { id: 'google-chat', label: 'Google Chat · invio webhook', state: googleChatConfigured ? 'configured' : 'missing', detail: googleChatConfigured ? 'Webhook in uscita configurato; connettività da testare con un invio.' : 'Secret GOOGLE_CHAT_WEBHOOK_URL assente o non valido.' },
    { id: 'gmail', label: 'Gmail webhook', state: env.GMAIL_WEBHOOK_URL ? 'configured' : 'optional', detail: env.GMAIL_WEBHOOK_URL ? 'URL configurato.' : 'Integrazione opzionale non configurata.' },
    { id: 'd1', label: 'Memoria Cloudflare D1', state: env.AETHER_DB ? 'configured' : 'optional', detail: env.AETHER_DB ? 'Binding disponibile.' : 'Memoria cloud non collegata; resta disponibile la memoria locale.' }
  ];
  return json({ ok: true, authorized: true, checkedAt: new Date().toISOString(), checks });
}
