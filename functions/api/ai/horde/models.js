import { json } from '../../_shared.js';

const HORDE_MODELS_URL = 'https://oai.aihorde.net/v1/models';

export async function onRequestGet({ request }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort('timeout'), 5000);
  try {
    const upstream = await fetch(HORDE_MODELS_URL, {
      headers: { Accept: 'application/json', 'Client-Agent': 'AETHER-FOGLABS:5.28.0' },
      signal: controller.signal,
      cf: { cacheTtl: 15, cacheEverything: true }
    });
    if (!upstream.ok) return json({ ok: false, error: `AI Horde catalogo HTTP ${upstream.status}` }, 502, { 'Cache-Control': 'public, max-age=8, s-maxage=15' });
    const payload = await upstream.json();
    const models = (Array.isArray(payload?.data) ? payload.data : []).map((item) => {
      const horde = item?.x_horde || {};
      const workers = Math.max(0, Number(horde.workers) || 0);
      const queued = Math.max(0, Number(horde.queued) || 0);
      return {
        id: String(item?.id || '').slice(0, 180),
        workers,
        queued,
        context_length: Math.max(0, Number(item?.context_length) || 0),
        max_completion_tokens: Math.max(0, Number(item?.top_provider?.max_completion_tokens) || 0)
      };
    }).filter((item) => item.id && item.workers > 0);
    models.sort((a, b) => {
      const scoreA = a.workers / (1 + a.queued / 1000);
      const scoreB = b.workers / (1 + b.queued / 1000);
      return scoreB - scoreA || b.workers - a.workers || a.queued - b.queued;
    });
    return json({ ok: true, models: models.slice(0, 80), count: models.length, fetched_at: new Date().toISOString() }, 200, {
      'Cache-Control': 'public, max-age=8, s-maxage=15',
      'Vary': 'Accept'
    });
  } catch (error) {
    const message = error?.name === 'AbortError' ? 'Timeout leggendo il catalogo AI Horde.' : String(error?.message || error).slice(0, 220);
    return json({ ok: false, error: message }, 502, { 'Cache-Control': 'no-store' });
  } finally {
    clearTimeout(timer);
  }
}
