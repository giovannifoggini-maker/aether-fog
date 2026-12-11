import { json, isSameOriginRequest, verifyOwnerSession } from '../_shared.js';

function cleanText(value, maxLength) {
  return String(value ?? '').replace(/\u0000/g, '').replace(/\r/g, '').trim().slice(0, maxLength);
}
function cleanSources(value) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 6).map(item => {
    const title = cleanText(item?.title, 180);
    const rawUrl = cleanText(item?.url, 600);
    try {
      const parsed = new URL(rawUrl);
      if (!['https:', 'http:'].includes(parsed.protocol) || parsed.username || parsed.password) return null;
      return { title: title || parsed.hostname, url: parsed.href };
    } catch { return null; }
  }).filter(Boolean);
}

export async function onRequestPost({ request, env }) {
  if (!isSameOriginRequest(request)) return json({ error: 'Origine non consentita.' }, 403);
  const token = String(request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  const owner = await verifyOwnerSession(token, env);
  if (!owner) return json({ error: 'Invio dei report riservato al profilo proprietario verificato.' }, 401);

  const webhookUrl = String(env.GOOGLE_CHAT_WEBHOOK_URL || '');
  if (!/^https:\/\/chat\.googleapis\.com\/v1\/spaces\/[^/?#]+\/messages\?/.test(webhookUrl) || webhookUrl.length > 2048) {
    return json({ error: 'Webhook Google Chat non configurato. Aggiungi GOOGLE_CHAT_WEBHOOK_URL nei Secrets Cloudflare.' }, 503);
  }
  const length = Number(request.headers.get('Content-Length') || 0);
  if (length > 24 * 1024) return json({ error: 'Report troppo grande.' }, 413);
  try {
    const data = await request.json();
    const report = data?.report;
    if (!report || typeof report !== 'object' || Array.isArray(report)) {
      return json({ error: 'È richiesto un report di analisi strutturato; non sono supportati messaggi liberi.' }, 400);
    }
    const question = cleanText(report.question, 500);
    const answer = cleanText(report.answer, 12000);
    const sources = cleanSources(report.sources);
    if (!question || !answer) return json({ error: 'Il report deve includere la richiesta e il risultato dell’analisi.' }, 400);

    const lines = [
      'AETHER / FOGLABS — REPORT DI ANALISI',
      `Data invio: ${new Date().toISOString()}`,
      '',
      'RICHIESTA', question,
      '',
      'RISULTATI', answer
    ];
    if (sources.length) {
      lines.push('', 'FONTI CONSULTATE');
      sources.forEach((source, index) => lines.push(`[${index + 1}] ${source.title}`, source.url));
    }
    let outgoing = lines.join('\n');
    const CHAT_SAFE_LIMIT = 3900;
    if (outgoing.length > CHAT_SAFE_LIMIT) {
      outgoing = outgoing.slice(0, CHAT_SAFE_LIMIT - 40).trimEnd() + '\n\n[Report abbreviato per limite di lunghezza]';
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort('timeout'), 15000);
    let upstream;
    try {
      upstream = await fetch(webhookUrl, {
        method: 'POST', redirect: 'manual', signal: controller.signal,
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Accept': 'application/json' },
        body: JSON.stringify({ text: outgoing })
      });
    } finally { clearTimeout(timer); }
    const raw = await upstream.text().catch(() => '');
    if (!upstream.ok) return json({ error: `Google Chat ha rifiutato il report (HTTP ${upstream.status}). ${raw.slice(0, 180)}` }, 502);
    return json({ ok: true, sent: true, kind: 'analysis_report', sentAt: new Date().toISOString(), message: 'Report di analisi inviato nello spazio Google Chat collegato.' });
  } catch (error) {
    const message = error?.name === 'AbortError' ? 'Google Chat non ha risposto entro 15 secondi.' : String(error?.message || error).slice(0, 240);
    return json({ error: message }, 502);
  }
}
