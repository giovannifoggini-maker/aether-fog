import { json } from '../_shared.js';

export async function onRequestGet() {
  try {
    const response = await fetch('https://oai.aihorde.net/v1/models', {
      headers: { Accept: 'application/json', 'Client-Agent': 'AETHER-JARVIS:5.25.2:FOGLABS' },
      cf: { cacheTtl: 5, cacheEverything: true }
    });
    if (!response.ok) return json({ ok:false, error:`AI Horde non ha restituito i modelli (HTTP ${response.status}).` }, 502);
    const payload = await response.json();
    const models = (Array.isArray(payload?.data) ? payload.data : [])
      .filter(model => Array.isArray(model?.architecture?.input_modalities) && model.architecture.input_modalities.includes('image'))
      .map(model => ({ id:String(model.id || ''), workers:Number(model.x_horde?.workers || 0), queued:Number(model.x_horde?.queued || 0), context_length:Number(model.context_length || 0) }))
      .filter(model => model.id && model.workers > 0)
      .sort((a,b) => b.workers-a.workers || a.queued-b.queued)
      .slice(0,60);
    return json({ ok:true, models, count:models.length });
  } catch (error) {
    return json({ ok:false, error:'Impossibile leggere i modelli visione AI Horde: '+String(error?.message||error).slice(0,220) }, 502);
  }
}
