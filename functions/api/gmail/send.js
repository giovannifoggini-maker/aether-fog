import { json, isSameOriginRequest, verifyOwnerSession } from '../_shared.js';

const EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
export async function onRequestPost({ request, env }) {
  if (!isSameOriginRequest(request)) return json({ error: 'Origine non consentita.' }, 403);
  const token = String(request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  const owner = await verifyOwnerSession(token, env);
  if (!owner) return json({ error: 'Invio riservato al profilo proprietario. Effettua nuovamente la registrazione.' }, 401);
  const webhookUrl = String(env.GMAIL_WEBHOOK_URL || '');
  const webhookSecret = String(env.GMAIL_WEBHOOK_SECRET || '');
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec(?:\?.*)?$/.test(webhookUrl) || webhookSecret.length < 24) {
    return json({ error: 'Webhook Gmail non configurato. Segui COLLEGA-GMAIL-WEBHOOK.md e aggiungi i due segreti Cloudflare.' }, 503);
  }
  const length = Number(request.headers.get('Content-Length') || 0);
  if (length > 48 * 1024) return json({ error: 'Email troppo grande (massimo 48 KB).' }, 413);
  try {
    const data = await request.json();
    const to = String(data.to || '').trim();
    const subject = String(data.subject || '').trim();
    const body = String(data.body || '').trim();
    const requestId = String(data.requestId || '').trim().slice(0, 80);
    if (!EMAIL_RE.test(to) || to.length > 254) return json({ error: 'Indirizzo destinatario non valido.' }, 400);
    if (!subject || subject.length > 200) return json({ error: 'Oggetto mancante o troppo lungo (massimo 200 caratteri).' }, 400);
    if (!body || body.length > 18000) return json({ error: 'Testo email vuoto o troppo lungo (massimo 18.000 caratteri).' }, 400);
    if (!requestId) return json({ error: 'Identificativo invio mancante.' }, 400);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort('timeout'), 25_000);
    let upstream;
    try {
      upstream = await fetch(webhookUrl, {
        method: 'POST', redirect: 'follow', signal: controller.signal,
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ secret: webhookSecret, requestId, to, subject, body }),
      });
    } finally { clearTimeout(timer); }
    const raw = await upstream.text().catch(() => '');
    let result;
    try { result = JSON.parse(raw); } catch { return json({ error: 'Il webhook Google non ha restituito JSON. Verifica che la Web App Apps Script sia distribuita come Chiunque e che l’URL termini in /exec.' }, 502); }
    if (!upstream.ok || result?.ok !== true) return json({ error: String(result?.error || `Webhook Gmail HTTP ${upstream.status}`).slice(0, 300) }, 502);
    return json({ ok: true, sent: true, to, subject, sentAt: new Date().toISOString(), message: 'Email inviata tramite Gmail.' });
  } catch (error) {
    const message = error?.name === 'AbortError' ? 'Il webhook Gmail non ha risposto entro 25 secondi.' : String(error?.message || error).slice(0, 300);
    return json({ error: message }, 502);
  }
}
