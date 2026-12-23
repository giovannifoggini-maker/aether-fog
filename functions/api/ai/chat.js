import { json } from '../_shared.js';

const OPENAI_COMPATIBLE = {
  openai: 'https://api.openai.com/v1',
  groq: 'https://api.groq.com/openai/v1',
  deepseek: 'https://api.deepseek.com/v1',
  mistral: 'https://api.mistral.ai/v1',
  aihorde: 'https://oai.aihorde.net/v1',
};
const CUSTOM_IDS = new Set(['custom', ...Array.from({ length: 8 }, (_, index) => `custom_${index + 1}`)]);
const MAX_BODY = 600_000;

function sameOrigin(request) {
  const origin = request.headers.get('Origin');
  if (!origin) return false;
  try { return new URL(origin).origin === new URL(request.url).origin; } catch { return false; }
}
function cleanMessages(value) {
  if (!Array.isArray(value) || value.length < 1 || value.length > 32) throw new Error('Cronologia non valida: massimo 32 messaggi.');
  const system = [];
  const turns = [];
  for (const item of value) {
    if (!item || !['system', 'user', 'assistant'].includes(item.role) || typeof item.content !== 'string') continue;
    const content = item.content.trim().slice(0, 10000);
    if (!content) continue;
    if (item.role === 'system') system.push(content);
    else turns.push({ role: item.role, content });
  }
  return [{ role: 'system', content: system.join('\n\n').slice(0, 24000) || 'Sei AETHER. Rispondi in italiano in modo accurato e diretto.' }, ...turns].slice(0, 32);
}
function customEndpoint(baseUrl) {
  let parsed;
  try { parsed = new URL(String(baseUrl || '')); } catch { throw new Error('Base URL personalizzata non valida.'); }
  const host = parsed.hostname.toLowerCase();
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password || parsed.search || parsed.hash) throw new Error('La Base URL personalizzata deve essere HTTPS e non contenere credenziali, query o frammenti.');
  if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal') || /^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host) || /^172\.(1[6-9]|2\d|3[01])\./.test(host) || host === '::1') throw new Error('La Base URL personalizzata deve puntare a un host HTTPS pubblico.');
  parsed.pathname = parsed.pathname.replace(/\/+$/, '');
  if (!parsed.pathname.endsWith('/v1')) parsed.pathname += '/v1';
  return parsed.toString().replace(/\/$/, '') + '/chat/completions';
}
function extractOpenAI(data) {
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) return content.map(part => typeof part?.text === 'string' ? part.text : '').join('');
  return '';
}
async function readProviderError(response) {
  const raw = await response.text().catch(() => '');
  try {
    const data = JSON.parse(raw);
    return String(data?.error?.message || data?.message || data?.error || `Provider HTTP ${response.status}`).slice(0, 500);
  } catch { return `Il provider ha restituito HTTP ${response.status}: ${raw.slice(0, 220)}`; }
}
async function fetchWithTimeout(url, init, timeoutMs = 300_000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort('timeout'), timeoutMs);
  try { return await fetch(url, { ...init, signal: controller.signal }); }
  catch (error) {
    if (error?.name === 'AbortError') throw new Error(`Il provider AI non ha risposto entro ${Math.ceil(timeoutMs / 1000)} secondi.`);
    throw new Error(`Connessione al provider non riuscita: ${String(error?.message || error).slice(0, 240)}`);
  } finally { clearTimeout(timer); }
}


function geminiSseResponse(upstream) {
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const body = new ReadableStream({
    async start(controller) {
      const reader = upstream.body?.getReader();
      if (!reader) { controller.enqueue(encoder.encode('data: '+JSON.stringify({error:{message:'Gemini streaming body non disponibile.'}})+'\n\n')); controller.close(); return; }
      let buffer = '';
      let emitted = false;
      const emitText = (text) => {
        if (!text) return;
        emitted = true;
        controller.enqueue(encoder.encode('data: '+JSON.stringify({choices:[{delta:{content:text}}]})+'\n\n'));
      };
      const parseEvent = (block) => {
        const data = block.split(/\r?\n/).filter(line => line.startsWith('data:')).map(line => line.slice(5).trim()).join('\n');
        if (!data || data === '[DONE]') return;
        let event;
        try { event = JSON.parse(data); } catch { return; }
        if (event.error) {
          const message = String(event.error.message || 'Gemini streaming error').slice(0, 500);
          controller.enqueue(encoder.encode('data: '+JSON.stringify({error:{message}})+'\n\n'));
          return;
        }
        const text = (event.candidates?.[0]?.content?.parts || []).map(part => typeof part.text === 'string' ? part.text : '').join('');
        emitText(text);
      };
      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const blocks = buffer.split(/\r?\n\r?\n/);
          buffer = blocks.pop() || '';
          for (const block of blocks) parseEvent(block);
        }
        buffer += decoder.decode();
        if (buffer.trim()) parseEvent(buffer);
        if (!emitted) controller.enqueue(encoder.encode('data: '+JSON.stringify({error:{message:'Gemini ha chiuso lo streaming senza restituire testo.'}})+'\n\n'));
        controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        controller.close();
      } catch (error) {
        try { await reader.cancel(); } catch {}
        controller.enqueue(encoder.encode('data: '+JSON.stringify({error:{message:String(error?.message || error).slice(0, 360)}})+'\n\n'));
        controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        controller.close();
      }
    },
    cancel() { try { upstream.body?.cancel(); } catch {} },
  });
  return new Response(body, { status: 200, headers: {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    'X-Content-Type-Options': 'nosniff',
    'X-Accel-Buffering': 'no',
  }});
}

export async function onRequestPost({ request }) {
  if (!sameOrigin(request)) return json({ error: 'Richiesta non consentita da un’origine esterna.' }, 403);
  const length = Number(request.headers.get('Content-Length') || 0);
  if (length > MAX_BODY) return json({ error: 'Richiesta troppo grande.' }, 413);
  try {
    const data = await request.json();
    const provider = String(data.provider || '').toLowerCase();
    const model = String(data.model || '').trim().slice(0, 180);
    let hordeModels = [];
    if (provider === 'aihorde' && Array.isArray(data.models)) {
      const submittedModels = data.models.map(value => String(value ?? '').trim().slice(0, 180));
      if (!submittedModels.length || submittedModels.length > 5 || submittedModels.some(value => !value) || new Set(submittedModels).size !== submittedModels.length) {
        return json({ error: 'Pool AI Horde non valido: usa da 1 a 5 Model ID non vuoti e distinti.' }, 400);
      }
      hordeModels = submittedModels;
    }
    const apiKey = String(data.api_key || '').trim().slice(0, 600);
    const baseUrl = String(data.base_url || '').trim().slice(0, 500);
    const maxTokens = Math.max(32, Math.min(1800, Number(data.max_tokens) || 500));
    const temperature = Math.max(0, Math.min(1.5, Number.isFinite(Number(data.temperature)) ? Number(data.temperature) : 0.3));
    const streamRequested = data.stream === true;
    const requestedThinking = String(data.thinking_level || 'MEDIUM').toUpperCase();
    const thinkingLevel = ['LOW', 'MEDIUM', 'HIGH'].includes(requestedThinking) ? requestedThinking : 'MEDIUM';
    const messages = cleanMessages(data.messages);
    if (!apiKey) return json({ error: 'Chiave API mancante. Inseriscila nelle impostazioni AI del browser.' }, 400);
    if (!model && !hordeModels.length) return json({ error: 'Model ID mancante.' }, 400);

    let response;
    if (provider === 'anthropic') {
      const system = messages.filter(item => item.role === 'system').map(item => item.content).join('\n\n');
      const conversation = messages.filter(item => item.role !== 'system');
      if (!conversation.length) return json({ error: 'Inserisci almeno un messaggio utente.' }, 400);
      response = await fetchWithTimeout('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model, max_tokens: maxTokens, temperature, system, messages: conversation }),
      });
      if (!response.ok) return json({ error: await readProviderError(response) }, 502);
      const result = await response.json();
      const content = Array.isArray(result.content) ? result.content.filter(part => part.type === 'text').map(part => part.text || '').join('') : '';
      if (!content.trim()) return json({ error: 'Anthropic non ha restituito testo.' }, 502);
      return json({ ok: true, content: content.trim(), provider, model });
    }

    if (provider === 'gemini') {
      const system = messages.filter(item => item.role === 'system').map(item => item.content).join('\n\n');
      const contents = messages.filter(item => item.role !== 'system').map(item => ({
        role: item.role === 'assistant' ? 'model' : 'user', parts: [{ text: item.content }],
      }));
      if (!contents.length) return json({ error: 'Inserisci almeno un messaggio utente.' }, 400);
      const endpointAction = streamRequested ? 'streamGenerateContent?alt=sse' : 'generateContent';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:${endpointAction}`;
      response = await fetchWithTimeout(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(streamRequested ? { Accept: 'text/event-stream' } : {}), 'x-goog-api-key': apiKey },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents, generationConfig: { maxOutputTokens: maxTokens, temperature, thinkingConfig: { thinkingLevel } } }),
      });
      if (!response.ok) return json({ error: await readProviderError(response) }, 502);
      if (streamRequested && response.body) return geminiSseResponse(response);
      const result = await response.json();
      const content = (result?.candidates?.[0]?.content?.parts || []).map(part => part.text || '').join('');
      if (!content.trim()) return json({ error: 'Gemini non ha restituito testo.' }, 502);
      return json({ ok: true, content: content.trim(), provider, model });
    }

    let base = OPENAI_COMPATIBLE[provider];
    if (CUSTOM_IDS.has(provider)) base = customEndpoint(baseUrl).replace(/\/chat\/completions$/, '');
    if (!base) return json({ error: 'Provider non supportato da Cloudflare.' }, 400);
    const endpoint = CUSTOM_IDS.has(provider) ? `${base}/chat/completions` : `${base}/chat/completions`;
    const chatPayload = { messages, max_tokens: maxTokens, temperature, stream: streamRequested };
    if (provider === 'aihorde') {
      const requestedAvailability = String(data.horde?.availability_mode || '').toLowerCase();
      chatPayload.horde = {
        include_reasoning: false,
        ...(requestedAvailability === 'fail_fast' ? { availability_mode: 'fail_fast' } : {})
      };
    }
    if (provider === 'aihorde' && hordeModels.length) chatPayload.models = hordeModels;
    else chatPayload.model = model;
    response = await fetchWithTimeout(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}`, ...(provider === 'aihorde' ? { 'X-Title': 'AETHER JARVIS', Accept: streamRequested ? 'text/event-stream, application/json' : 'application/json' } : {}) },
      body: JSON.stringify(chatPayload),
    }, provider === 'aihorde' && streamRequested ? 600_000 : (provider === 'aihorde' ? 300_000 : 90_000));
    if (!response.ok) return json({ error: await readProviderError(response) }, 502);
    const contentType = String(response.headers.get('Content-Type') || '').toLowerCase();
    if (streamRequested && contentType.includes('text/event-stream') && response.body) {
      return new Response(response.body, { status: 200, headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'X-Content-Type-Options': 'nosniff',
        'X-Accel-Buffering': 'no',
      }});
    }
    const result = await response.json();
    const content = extractOpenAI(result);
    if (!content.trim()) return json({ error: 'Il provider non ha restituito testo.' }, 502);
    return json({ ok: true, content: content.trim(), provider, model });
  } catch (error) {
    return json({ error: String(error?.message || error).slice(0, 600) }, 400);
  }
}
