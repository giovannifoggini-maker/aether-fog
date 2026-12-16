import { decryptToken } from '../gmail/_oauth.js';

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
}
function cleanText(value, max = 6000) { return String(value || '').replace(/\u0000/g, '').trim().slice(0, max); }

export async function verifyGoogleChat(request, env) {
  const token = String(request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token || token.length > 8192) return false;
  const endpoint = String(env.GOOGLE_CHAT_EVENTS_URL || new URL('/api/google-chat/events', request.url).href);
  const infoUrl = new URL('https://oauth2.googleapis.com/tokeninfo');
  infoUrl.searchParams.set('id_token', token);
  let response;
  try { response = await fetch(infoUrl, { headers: { Accept: 'application/json' } }); }
  catch { return false; }
  if (!response.ok) return false;
  const claims = await response.json().catch(() => ({}));
  const email = String(claims.email || '').toLowerCase();
  const expectedEmail = String(env.GOOGLE_CHAT_SERVICE_ACCOUNT_EMAIL || 'chat@system.gserviceaccount.com').toLowerCase();
  const emailVerified = claims.email_verified === true || claims.email_verified === 'true';
  return (claims.iss === 'https://accounts.google.com' || claims.iss === 'accounts.google.com')
    && claims.aud === endpoint && emailVerified && email === expectedEmail
    && Number(claims.exp) > Math.floor(Date.now() / 1000);
}

function customEndpoint(baseUrl) {
  let parsed;
  try { parsed = new URL(String(baseUrl || '')); } catch { throw new Error('Base URL dello slot personalizzato non valida.'); }
  const host = parsed.hostname.toLowerCase();
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password || parsed.search || parsed.hash) throw new Error('Base URL personalizzata non valida: serve HTTPS senza credenziali o query.');
  if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal') || /^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host) || /^172\.(1[6-9]|2\d|3[01])\./.test(host) || host === '::1') throw new Error('La Base URL personalizzata deve puntare a un host HTTPS pubblico.');
  parsed.pathname = parsed.pathname.replace(/\/+$/, '');
  if (!parsed.pathname.endsWith('/v1')) parsed.pathname += '/v1';
  return parsed.toString().replace(/\/$/, '') + '/chat/completions';
}
const OPENAI_BASES = {
  openai: 'https://api.openai.com/v1',
  groq: 'https://api.groq.com/openai/v1',
  deepseek: 'https://api.deepseek.com/v1',
  mistral: 'https://api.mistral.ai/v1',
  aihorde: 'https://oai.aihorde.net/v1'
};
function extractOpenAI(data) {
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) return content.map(part => typeof part?.text === 'string' ? part.text : '').join('');
  return '';
}
async function providerError(response) {
  const raw = await response.text().catch(() => '');
  try { const data = JSON.parse(raw); return String(data?.error?.message || data?.message || data?.error || `Provider HTTP ${response.status}`).slice(0, 220); }
  catch { return `Il provider ha restituito HTTP ${response.status}: ${raw.slice(0, 120)}`; }
}
async function callProvider(profile, messages) {
  const provider = String(profile.provider || '').toLowerCase();
  const model = cleanText(profile.model, 180);
  const key = String(profile.api_key || '').trim();
  if (!key || !model) throw new Error('Lo slot AI sincronizzato da AETHER è incompleto. Apri CONNESSIONE AI e salva un provider cloud.');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort('timeout'), 23500);
  try {
    let response;
    if (provider === 'anthropic') {
      const system = messages.filter(item => item.role === 'system').map(item => item.content).join('\n\n');
      const conversation = messages.filter(item => item.role !== 'system');
      response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST', signal: controller.signal,
        headers: { 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model, max_tokens: 850, temperature: 0.35, system, messages: conversation })
      });
      if (!response.ok) throw new Error(await providerError(response));
      const data = await response.json();
      const text = Array.isArray(data.content) ? data.content.filter(part => part.type === 'text').map(part => part.text || '').join('') : '';
      if (!text.trim()) throw new Error('Anthropic non ha restituito testo.');
      return text.trim().slice(0, 3800);
    }
    if (provider === 'gemini') {
      const system = messages.filter(item => item.role === 'system').map(item => item.content).join('\n\n');
      const contents = messages.filter(item => item.role !== 'system').map(item => ({ role: item.role === 'assistant' ? 'model' : 'user', parts: [{ text: item.content }] }));
      response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST', signal: controller.signal,
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents, generationConfig: { maxOutputTokens: 850, temperature: 0.35 } })
      });
      if (!response.ok) throw new Error(await providerError(response));
      const data = await response.json();
      const text = (data?.candidates?.[0]?.content?.parts || []).map(part => part.text || '').join('');
      if (!text.trim()) throw new Error('Gemini non ha restituito testo.');
      return text.trim().slice(0, 3800);
    }
    let base = OPENAI_BASES[provider];
    if (provider === 'custom' || /^custom_[1-8]$/.test(provider)) base = customEndpoint(profile.base_url).replace(/\/chat\/completions$/, '');
    if (!base) throw new Error('Il provider selezionato in AETHER non è supportato dal bot Google Chat.');
    response = await fetch(base + '/chat/completions', {
      method: 'POST', signal: controller.signal,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}`, ...(provider === 'aihorde' ? { 'X-Title': 'AETHER JARVIS' } : {}) },
      body: JSON.stringify({ model, messages, max_tokens: 850, temperature: 0.35, stream: false })
    });
    if (!response.ok) throw new Error(await providerError(response));
    const data = await response.json();
    const text = extractOpenAI(data);
    if (!text.trim()) throw new Error('Il provider AI non ha restituito una risposta testuale.');
    return text.trim().slice(0, 3800);
  } catch (error) {
    if (error?.name === 'AbortError') throw new Error('Il provider AI non ha risposto entro 23 secondi.');
    throw error;
  } finally { clearTimeout(timer); }
}

async function getAIProfile(ownerId, env) {
  if (!env.GOOGLE_DB) throw new Error('Il binding D1 GOOGLE_DB non è collegato.');
  let row;
  try {
    row = await env.GOOGLE_DB.prepare('SELECT profile_enc FROM google_chat_ai_profile WHERE owner_id = ?').bind(ownerId).first();
  } catch (error) {
    if (String(error?.message || error).toLowerCase().includes('no such table')) throw new Error('Manca la tabella del provider AI del bot. Esegui una volta la migrazione 0004_google_chat_ai_profile.sql nel database aether-prime.');
    throw error;
  }
  if (!row?.profile_enc) throw new Error('Non ho ancora ricevuto il provider AI di AETHER. Apri JARVIS con il profilo proprietario, seleziona uno slot AI cloud e premi SALVA PROVIDER.');
  try { return JSON.parse(await decryptToken(row.profile_enc, env)); }
  catch { throw new Error('Non riesco a decifrare il provider AI salvato. Controlla GOOGLE_TOKEN_ENCRYPTION_KEY.'); }
}

/**
 * Google Chat created after July 2025 commonly sends Workspace Add-on event
 * objects (`event.chat.messagePayload`) and expects a hostAppDataAction reply.
 * Older Chat apps send `event.type` / `event.message` and expect `{text}`.
 * Support both wire formats so the same Pages Function works with either app.
 */
export function normalizeGoogleChatEvent(event) {
  const chat = event?.chat && typeof event.chat === 'object' ? event.chat : null;
  if (chat) {
    if (chat.addedToSpacePayload) {
      return { format: 'addon', type: 'ADDED_TO_SPACE', message: {}, space: chat.addedToSpacePayload.space || chat.space || {}, threadName: '' };
    }
    if (chat.removedFromSpacePayload) {
      return { format: 'addon', type: 'REMOVED_FROM_SPACE', message: {}, space: chat.removedFromSpacePayload.space || chat.space || {}, threadName: '' };
    }
    const payload = chat.messagePayload || chat.appCommandPayload || null;
    if (payload) {
      const message = payload.message || {};
      const threadName = cleanText(message.thread?.name || payload.thread?.name, 300);
      return {
        format: 'addon',
        type: chat.messagePayload ? 'MESSAGE' : 'APP_COMMAND',
        message,
        space: payload.space || chat.space || {},
        threadName
      };
    }
    return { format: 'addon', type: 'OTHER', message: {}, space: chat.space || {}, threadName: '' };
  }

  const message = event?.message || {};
  return {
    format: 'legacy',
    type: String(event?.type || ''),
    message,
    space: event?.space || {},
    threadName: cleanText(message.thread?.name, 300)
  };
}

export function googleChatResponse(format, message = {}) {
  if (format === 'addon') {
    return {
      hostAppDataAction: {
        chatDataAction: {
          createMessageAction: { message }
        }
      }
    };
  }
  return message;
}

function eventJson(format, message = {}, status = 200) {
  return json(googleChatResponse(format, message), status);
}

export async function onRequestPost({ request, env }) {
  if (!await verifyGoogleChat(request, env)) return json({ error: 'Richiesta Google Chat non autenticata.' }, 401);
  let event;
  try { event = await request.json(); } catch { return json({ error: 'JSON non valido.' }, 400); }

  const normalized = normalizeGoogleChatEvent(event);
  const { format, type, message } = normalized;
  const space = normalized.space || {};
  if (type === 'ADDED_TO_SPACE') {
    return eventJson(format, { text: 'Ciao! Sono JARVIS di FogLabs. In questo messaggio diretto puoi scrivermi normalmente. Negli spazi di gruppo, menzionami con @JARVIS.' });
  }
  if (type === 'REMOVED_FROM_SPACE' || type === 'OTHER') return json({});
  if (type !== 'MESSAGE' && type !== 'APP_COMMAND') return json({});

  if (message.sender?.type === 'BOT') return json({});
  const spaceName = cleanText(space.name, 250);
  const originalThreadName = normalized.threadName;
  const isDirectMessage = space.singleUserBotDm === true || space.spaceType === 'DIRECT_MESSAGE' || space.type === 'DM';
  const fullText = cleanText(message.text || message.argumentText, 6000);
  const raw = cleanText(message.argumentText || message.text, 6000);
  if (!raw && !fullText) return json({});

  const ownerId = String(env.FOGLABS_OWNER_CODE || 'FogLabs-JARVIS');
  const storageThreadName = originalThreadName || (isDirectMessage && spaceName ? `${spaceName}/threads/__direct__` : '');
  let history = [];
  let knownThread = false;
  if (env.GOOGLE_DB && spaceName && storageThreadName) {
    try {
      const row = await env.GOOGLE_DB.prepare('SELECT history_json FROM google_chat_threads WHERE owner_id=? AND space_name=? AND thread_name=?')
        .bind(ownerId, spaceName, storageThreadName).first();
      if (row) { knownThread = true; try { history = JSON.parse(row.history_json || '[]'); if (!Array.isArray(history)) history = []; } catch { history = []; } }
    } catch { /* Missing thread table is reported below only if history cannot be stored. */ }
  }
  const mentioned = /\bjarvis\b/i.test(fullText) || Boolean(message.mention?.length) || Boolean(message.annotations?.some?.(item => item.type === 'USER_MENTION'));
  if (!isDirectMessage && type !== 'APP_COMMAND' && !mentioned && !(originalThreadName && knownThread)) return json({});
  const prompt = (raw || fullText).replace(/^\s*@?jarvis[\s,:-]*/i, '').trim() || 'Ciao JARVIS.';

  try {
    const profile = await getAIProfile(ownerId, env);
    const clipped = history.slice(-10).filter(item => ['user', 'assistant'].includes(item.role) && typeof item.content === 'string');
    const system = `Sei JARVIS, assistente personale di AETHER by FogLabs. Rispondi in italiano salvo diversa richiesta. Quando ti rivolgi alla persona, usa «Signore,» in modo naturale, senza ripeterlo in ogni messaggio. Rispondi in modo professionale, preciso e naturale. Non inventare fatti, ricerche, fonti o azioni. Da Google Chat non puoi controllare il browser, il PC o i dispositivi locali: per queste azioni chiedi di usare AETHER sul dispositivo. Non dichiarare di aver inviato email o eseguito operazioni che non hai effettivamente completato.`;
    const reply = await callProvider(profile, [{ role: 'system', content: system }, ...clipped, { role: 'user', content: prompt }]);
    if (env.GOOGLE_DB && spaceName && storageThreadName) {
      const updated = [...clipped, { role: 'user', content: prompt }, { role: 'assistant', content: reply }].slice(-12);
      try {
        await env.GOOGLE_DB.prepare(`INSERT INTO google_chat_threads(owner_id,space_name,thread_name,history_json,updated_at)
          VALUES(?,?,?,?,?) ON CONFLICT(owner_id,space_name,thread_name) DO UPDATE SET history_json=excluded.history_json,updated_at=excluded.updated_at`)
          .bind(ownerId, spaceName, storageThreadName, JSON.stringify(updated), new Date().toISOString()).run();
      } catch { /* The answer still goes to Chat if history persistence is unavailable. */ }
    }
    const result = { text: reply };
    if (originalThreadName && !isDirectMessage) result.thread = { name: originalThreadName };
    return eventJson(format, result);
  } catch (error) {
    const result = { text: 'Non riesco a completare la richiesta in questo momento: ' + String(error?.message || error).slice(0, 240) };
    if (originalThreadName && !isDirectMessage) result.thread = { name: originalThreadName };
    return eventJson(format, result);
  }
}
