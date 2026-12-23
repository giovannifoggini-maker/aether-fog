import { json } from '../_shared.js';

export async function onRequestGet() {
  try {
    const response = await fetch('https://oai.aihorde.net/v1/models', {
      headers: { Accept: 'application/json', 'Client-Agent': 'AETHER-JARVIS:5.27.5:FOGLABS' },
      cf: { cacheTtl: 5, cacheEverything: true }
    });
    if (!response.ok) return json({ ok:false, error:`AI Horde non ha restituito i modelli (HTTP ${response.status}).` }, 502);
    const payload = await response.json();
    const models = (Array.isArray(payload?.data) ? payload.data : [])
      .filter(model => Array.isArray(model?.architecture?.input_modalities) && model.architecture.input_modalities.includes('image'))
      .map(model => ({
        id:String(model.id || ''),
        workers:Number(model.x_horde?.workers || 0),
        queued:Number(model.x_horde?.queued || 0),
        context_length:Number(model.context_length || 0),
        max_tokens:Number(model.top_provider?.max_completion_tokens || 0),
        supports_json:Array.isArray(model.supported_parameters) && model.supported_parameters.includes('response_format')
      }))
      // Keep compatible image models even when the live worker count is zero.
      // AI Horde may still accept the request into its queue; the UI warns about waiting.
      .filter(model => model.id)
      // Prefer structured output, then live workers and lower queue pressure.
      .sort((a,b) => Number(b.supports_json)-Number(a.supports_json) || Number(b.max_tokens>=1200)-Number(a.max_tokens>=1200) || b.workers-a.workers || (a.queued/Math.max(1,a.workers))-(b.queued/Math.max(1,b.workers)))
      .slice(0,60);
    return json({ ok:true, models, count:models.length });
  } catch (error) {
    return json({ ok:false, error:'Impossibile leggere i modelli visione AI Horde: '+String(error?.message||error).slice(0,220) }, 502);
  }
}
