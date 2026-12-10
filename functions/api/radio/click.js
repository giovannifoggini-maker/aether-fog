import { json } from '../_shared.js';
import { isStationUuid, radioBrowserJson, safeStreamUrl } from './_shared.js';

export async function onRequestGet({ request }) {
  try {
    const stationuuid = String(new URL(request.url).searchParams.get('uuid') || '').trim();
    if (!isStationUuid(stationuuid)) return json({ ok: false, error: 'Identificativo stazione radio non valido.' }, 400);
    const raw = await radioBrowserJson('/json/url/' + stationuuid);
    if (!raw || typeof raw !== 'object' || !['true', '1'].includes(String(raw.ok).toLowerCase())) {
      throw new Error('Radio Browser non ha restituito uno stream valido.');
    }
    const streamUrl = safeStreamUrl(raw.url);
    if (!streamUrl) throw new Error('La stazione non restituisce uno stream HTTP/HTTPS valido.');
    return json({ ok: true, stationuuid, name: String(raw.name || 'Radio').slice(0, 160), url: streamUrl });
  } catch (error) {
    return json({ ok: false, error: String(error?.message || error).slice(0, 220) }, 502);
  }
}
