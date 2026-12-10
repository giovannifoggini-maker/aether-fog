import { json } from '../_shared.js';
import { normalizeStation, radioBrowserJson } from './_shared.js';

export async function onRequestGet({ request }) {
  try {
    const url = new URL(request.url);
    const name = String(url.searchParams.get('name') || '').replace(/[\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
    const countrycode = String(url.searchParams.get('countrycode') ?? 'IT').trim().toUpperCase();
    if (countrycode && !/^[A-Z]{2}$/.test(countrycode)) {
      return json({ ok: false, error: 'Codice Paese radio non valido.', stations: [] }, 400);
    }
    const params = { limit: '35', hidebroken: 'true', order: 'clickcount', reverse: 'true' };
    if (name) params.name = name;
    if (countrycode) params.countrycode = countrycode;
    const raw = await radioBrowserJson('/json/stations/search', params);
    if (!Array.isArray(raw)) throw new Error('Il catalogo radio ha restituito un formato inatteso.');
    const seen = new Set();
    const stations = [];
    for (const item of raw) {
      const station = normalizeStation(item);
      if (!station || seen.has(station.stationuuid)) continue;
      seen.add(station.stationuuid);
      stations.push(station);
      if (stations.length >= 30) break;
    }
    return json({ ok: true, stations, count: stations.length, source: 'Radio Browser' });
  } catch (error) {
    return json({ ok: false, error: String(error?.message || error).slice(0, 220), stations: [] }, 502);
  }
}
