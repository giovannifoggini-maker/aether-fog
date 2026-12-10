const RADIO_BROWSER_MIRRORS = [
  'https://de1.api.radio-browser.info',
  'https://nl1.api.radio-browser.info',
  'https://at1.api.radio-browser.info'
];
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isStationUuid(value) {
  return UUID_PATTERN.test(String(value || '').trim());
}

export function safeStreamUrl(value) {
  const raw = String(value || '').trim();
  if (!raw || raw.length > 2048) return '';
  try {
    const parsed = new URL(raw);
    if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname || parsed.username || parsed.password) return '';
    return parsed.href;
  } catch {
    return '';
  }
}

export async function radioBrowserJson(path, params = {}) {
  if (!path.startsWith('/json/') || path.includes('..')) throw new Error('Percorso radio non valido.');
  const query = new URLSearchParams(params).toString();
  let lastError = 'nessun server Radio Browser disponibile';
  for (const mirror of RADIO_BROWSER_MIRRORS) {
    const url = mirror + path + (query ? '?' + query : '');
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'User-Agent': 'AETHER-FogLabs/5.9.9 (radio directory)'
        },
        signal: AbortSignal.timeout(9000)
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const data = await response.json();
      return data;
    } catch (error) {
      lastError = String(error?.message || error).slice(0, 120);
    }
  }
  throw new Error('Catalogo radio temporaneamente non raggiungibile: ' + lastError);
}

export function normalizeStation(item) {
  if (!item || typeof item !== 'object') return null;
  const stationuuid = String(item.stationuuid || '').trim();
  const url = safeStreamUrl(item.url_resolved || item.url);
  if (!isStationUuid(stationuuid) || !url || item.lastcheckok === false || item.lastcheckok === 0 || item.lastcheckok === '0') return null;
  const bitrateValue = Number.parseInt(item.bitrate, 10);
  return {
    stationuuid,
    name: String(item.name || 'Stazione senza nome').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 160),
    url,
    country: String(item.country || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 80),
    codec: String(item.codec || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 24),
    bitrate: Number.isFinite(bitrateValue) && bitrateValue > 0 ? bitrateValue : 0,
    homepage: safeStreamUrl(item.homepage || '')
  };
}
