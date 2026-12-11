import { json, isSameOriginRequest, verifyOwnerSession } from '../_shared.js';

export async function onRequestGet({ request, env }) {
  if (!isSameOriginRequest(request)) return json({ error: 'Origine non consentita.' }, 403);
  const token = String(request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  const owner = await verifyOwnerSession(token, env);
  if (!owner) return json({ ok: false, authorized: false, configured: false, error: 'Profilo proprietario non autorizzato o sessione scaduta.' }, 401);
  const configured = /^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec(?:\?.*)?$/.test(String(env.GMAIL_WEBHOOK_URL || '')) && String(env.GMAIL_WEBHOOK_SECRET || '').length >= 24;
  return json({ ok: true, authorized: true, configured, provider: 'Google Apps Script → Gmail' });
}
