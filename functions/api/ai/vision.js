import { json } from '../_shared.js';

const MAX_BODY = 720_000;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function providerError(status, raw) {
  let message = String(raw || '').slice(0, 420);
  try { const data=JSON.parse(raw); message=String(data?.error?.message || data?.message || data?.error || message); } catch {}
  if (status === 403 && /TimeoutIP|put into timeout|abuse prevention/i.test(message)) {
    return 'AI Horde ha applicato un blocco temporaneo di rete (HTTP 403 TimeoutIP). Non è un errore della fotocamera o della chiave: attendi la scadenza del blocco oppure contatta il supporto AI Horde. JARVIS non ripeterà automaticamente la richiesta.';
  }
  return `AI Horde ha rifiutato l’analisi (HTTP ${status}): ${message}`;
}

export async function onRequestPost({ request }) {
  const origin = request.headers.get('Origin');
  try { if (!origin || new URL(origin).origin !== new URL(request.url).origin) return json({ ok:false, error:'Origine non consentita.' }, 403); }
  catch { return json({ ok:false, error:'Origine non consentita.' }, 403); }
  const length=Number(request.headers.get('Content-Length')||0);
  if (length>MAX_BODY) return json({ ok:false, error:'Immagine troppo grande per la richiesta. Usa uno snapshot più piccolo.' }, 413);
  try {
    const data=await request.json();
    const apiKey=String(data.api_key||'').trim().slice(0,600);
    const model=String(data.model||'').trim().slice(0,180);
    const prompt=String(data.prompt||'').trim().slice(0,2500);
    const image=String(data.image_data_url||'');
    const requestedTokens=Number(data.max_tokens||1500);
    const maxTokens=Number.isFinite(requestedTokens)?Math.max(256,Math.min(2400,Math.floor(requestedTokens))):1500;
    const responseFormat=data.response_format?.type==='json_object'?{type:'json_object'}:null;
    if (!apiKey) return json({ ok:false, error:'Chiave AI Horde assente nello slot salvato in AETHER.' }, 400);
    if (!model) return json({ ok:false, error:'Seleziona un modello vision.' }, 400);
    const match=image.match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/);
    if (!match) return json({ ok:false, error:'Formato immagine non valido. Usa JPEG, PNG o WebP.' }, 400);
    const base64=match[2];
    const estimatedBytes=Math.floor(base64.length*3/4)-(base64.endsWith('==')?2:base64.endsWith('=')?1:0);
    if (estimatedBytes<1 || estimatedBytes>MAX_IMAGE_BYTES) return json({ ok:false, error:'Immagine oltre il limite di 5 MiB.' }, 413);
    const upstream=await fetch('https://oai.aihorde.net/v1/chat/completions', {
      method:'POST',
      headers:{'Content-Type':'application/json','Accept':'application/json','Authorization':`Bearer ${apiKey}`,'Client-Agent':'AETHER-JARVIS:5.27.5:FOGLABS'},
      body:JSON.stringify({
        model,
        messages:[
          { role:'system', content:'Sei il modulo di analisi visiva di AETHER/JARVIS. Descrivi solo ciò che è visibile, segnala incertezza, non identificare persone e non inferire caratteristiche sensibili o diagnosi. Non inventare dettagli.' },
          { role:'user', content:[ {type:'text',text:prompt||'Descrivi gli elementi visibili nell’immagine.'}, {type:'image_url',image_url:{url:image,detail:'high'}} ] }
        ],
        max_tokens:maxTokens,
        temperature:0.15,
        ...(responseFormat?{response_format:responseFormat}:{}),
        stream:false
      }),
      signal:AbortSignal.timeout(90_000)
    });
    if (!upstream.ok) {
      const raw=await upstream.text().catch(()=> '');
      return json({ ok:false, error:providerError(upstream.status,raw), provider_status:upstream.status }, upstream.status===429?429:502);
    }
    const payload=await upstream.json();
    const content=payload?.choices?.[0]?.message?.content;
    const text=typeof content==='string'?content:Array.isArray(content)?content.map(part=>typeof part?.text==='string'?part.text:'').join(''):'';
    if (!text.trim()) return json({ ok:false, error:'AI Horde non ha restituito una descrizione testuale. Prova un altro modello vision.' }, 502);
    return json({ ok:true, content:text.trim().slice(0,12000), model, provider:'aihorde' });
  } catch (error) {
    const message=String(error?.message||error);
    if (/timeout|abort/i.test(message)) return json({ ok:false, error:'L’analisi visiva ha superato 90 secondi. Riprova con un modello vision con più worker disponibili.' }, 504);
    return json({ ok:false, error:'Analisi visiva non riuscita: '+message.slice(0,300) }, 502);
  }
}
