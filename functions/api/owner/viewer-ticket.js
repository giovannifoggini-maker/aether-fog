import { json, isSameOriginRequest, verifyOwnerSession, issueOwnerViewerTicket, verifyOwnerViewerTicket } from '../_shared.js';

function bearer(request) {
  return String(request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
}

export async function onRequestPost({ request, env }) {
  if (!isSameOriginRequest(request)) return json({ ok: false, error: 'Origine non consentita.' }, 403);
  const contentLength = Number(request.headers.get('Content-Length') || 0);
  if (contentLength > 4096) return json({ ok: false, error: 'Richiesta troppo grande.' }, 413);
  let body = {};
  try {
    const raw = await request.text();
    if (raw.trim()) body = JSON.parse(raw);
  } catch { return json({ ok: false, error: 'Richiesta JSON non valida.' }, 400); }

  // Viewer boot: validate the short-lived ticket carried in the URL fragment.
  if (typeof body.ticket === 'string') {
    const viewer = await verifyOwnerViewerTicket(body.ticket, env);
    if (!viewer) return json({ ok: false, authorized: false, error: 'Autorizzazione 3D scaduta o non valida. Riapri il visualizzatore da JARVIS PRIME.' }, 401);
    return json({ ok: true, authorized: true, purpose: 'viewer3d', owner: viewer.sub });
  }

  // Ticket issue: require the normal owner session and mint a 120-second ticket.
  const owner = await verifyOwnerSession(bearer(request), env);
  if (!owner) return json({ ok: false, authorized: false, error: 'Sessione proprietario non valida o scaduta.' }, 401);
  try {
    const ticket = await issueOwnerViewerTicket(owner, String(env.FOGLABS_SESSION_SECRET || ''));
    return json({ ok: true, ticket, expiresIn: 120, purpose: 'viewer3d' });
  } catch (error) {
    return json({ ok: false, error: error?.message || 'Impossibile autorizzare il visualizzatore 3D.' }, 503);
  }
}
