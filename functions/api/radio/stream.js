import { json } from '../_shared.js';
import { isStationUuid, radioBrowserJson, safeStreamUrl } from './_shared.js';

// Same-origin relay for HTTP-only stations when AETHER itself is served over HTTPS.
// This keeps the browser from blocking an insecure mixed-content audio request.
export async function onRequestGet({ request }) {
  try {
    const stationuuid = String(new URL(request.url).searchParams.get('uuid') || '').trim();
    if (!isStationUuid(stationuuid)) return json({ ok: false, error: 'Identificativo stazione radio non valido.' }, 400);
    const station = await radioBrowserJson('/json/url/' + stationuuid);
    const sourceUrl = safeStreamUrl(station?.url);
    if (!sourceUrl) return json({ ok: false, error: 'Stream radio non valido o non disponibile.' }, 502);

    const headers = new Headers({ Accept: '*/*', 'User-Agent': 'AETHER-FogLabs/5.9.9 (radio audio relay)' });
    const range = request.headers.get('Range');
    if (range) headers.set('Range', range);
    const upstream = await fetch(sourceUrl, { method: 'GET', headers, redirect: 'follow' });
    if (!upstream.ok && upstream.status !== 206) {
      return json({ ok: false, error: 'La stazione radio ha risposto HTTP ' + upstream.status + '.' }, 502);
    }
    if (!upstream.body) return json({ ok: false, error: 'La stazione non ha restituito un flusso audio.' }, 502);

    const responseHeaders = new Headers({
      'Content-Type': upstream.headers.get('Content-Type') || 'audio/mpeg',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    });
    for (const header of ['Content-Length', 'Content-Range', 'Accept-Ranges', 'icy-metaint', 'icy-name', 'icy-description']) {
      const value = upstream.headers.get(header);
      if (value) responseHeaders.set(header, value);
    }
    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
  } catch (error) {
    return json({ ok: false, error: 'Relay radio non disponibile: ' + String(error?.message || error).slice(0, 180) }, 502);
  }
}
