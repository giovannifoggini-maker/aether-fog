const GOOGLE_CHAT_SCOPE = 'https://www.googleapis.com/auth/chat.bot';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const AI_HORDE_BASE = 'https://aihorde.net/api/v2';
const HORDE_RETRY_DELAY_SECONDS = 30;
const MAX_QUEUE_ATTEMPTS = 99;

class PermanentJobError extends Error {
  constructor(message) {
    super(message);
    this.name = 'PermanentJobError';
  }
}

class RetryableJobError extends Error {
  constructor(message) {
    super(message);
    this.name = 'RetryableJobError';
  }
}

function clean(value, max = 6000) {
  return String(value ?? '').replace(/\u0000/g, '').trim().slice(0, max);
}

function base64UrlEncode(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlDecode(value) {
  const normalized = String(value).replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(normalized + '='.repeat((4 - normalized.length % 4) % 4));
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}

async function decryptProfile(value, env) {
  const secret = String(env.GOOGLE_TOKEN_ENCRYPTION_KEY || '');
  if (secret.length < 32) {
    throw new PermanentJobError('Il secret GOOGLE_TOKEN_ENCRYPTION_KEY non è configurato sul Worker consumatore.');
  }
  let packed;
  try { packed = base64UrlDecode(value); }
  catch { throw new PermanentJobError('Il profilo AI cifrato in GOOGLE_DB non è leggibile.'); }
  if (packed.length < 29) throw new PermanentJobError('Il profilo AI cifrato è incompleto.');

  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret));
  const key = await crypto.subtle.importKey('raw', digest, { name: 'AES-GCM' }, false, ['decrypt']);
  const iv = packed.slice(0, 12);
  const cipher = packed.slice(12);
  try {
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipher);
    return new TextDecoder().decode(plain);
  } catch {
    throw new PermanentJobError('Non riesco a decifrare il provider AI: GOOGLE_TOKEN_ENCRYPTION_KEY del Worker e di Pages devono essere identici.');
  }
}

async function readProfile(ownerId, env) {
  if (!env.GOOGLE_DB) throw new PermanentJobError('Binding D1 GOOGLE_DB non collegato al Worker consumatore.');
  let row;
  try {
    row = await env.GOOGLE_DB.prepare(
      'SELECT profile_enc FROM google_chat_ai_profile WHERE owner_id = ?'
    ).bind(ownerId).first();
  } catch (error) {
    if (String(error?.message || error).toLowerCase().includes('no such table')) {
      throw new PermanentJobError('Manca google_chat_ai_profile nel database aether-prime.');
    }
    throw new RetryableJobError('Lettura del profilo AI da D1 non riuscita: ' + clean(error?.message || error, 180));
  }
  if (!row?.profile_enc) {
    throw new PermanentJobError('Non trovo un provider AI cloud sincronizzato da AETHER. Apri CONNESSIONE AI, seleziona AI Horde e premi SALVA PROVIDER.');
  }
  let profile;
  try { profile = JSON.parse(await decryptProfile(row.profile_enc, env)); }
  catch (error) {
    if (error instanceof PermanentJobError) throw error;
    throw new PermanentJobError('Il profilo AI salvato non contiene JSON valido.');
  }
  if (String(profile.provider || '').toLowerCase() === 'local_qwen' || String(profile.provider || '').toLowerCase() === 'ollama_local') {
    throw new PermanentJobError('Il provider AI selezionato è locale e non è raggiungibile da Cloudflare. Seleziona AI Horde in AETHER.');
  }
  if (!clean(profile.model, 180) || !clean(profile.api_key, 800)) {
    throw new PermanentJobError('Lo slot AI sincronizzato non contiene Model ID o API key.');
  }
  return profile;
}

async function readHistory(job, env) {
  const row = await env.GOOGLE_DB.prepare(
    'SELECT history_json FROM google_chat_threads WHERE owner_id = ? AND space_name = ? AND thread_name = ?'
  ).bind(job.owner_id, job.space_name, job.thread_name).first();
  if (!row?.history_json) return [];
  try {
    const history = JSON.parse(row.history_json);
    return Array.isArray(history)
      ? history.filter(item => ['user', 'assistant'].includes(item?.role) && typeof item?.content === 'string').slice(-10)
      : [];
  } catch {
    return [];
  }
}

export function hordeCompatibleMessages(messages) {
  return messages.map(message => {
    if (message?.role === 'user' && typeof message.content === 'string') {
      return { role: 'user', content: [{ type: 'text', text: message.content }] };
    }
    return message;
  });
}

function systemPrompt() {
  return 'Sei AETHER, assistente personale AI di FogLabs. Se ti viene chiesto di presentarti, dì «Sono Aether, l’assistente AI di FogLabs»; non usare Jarvis come tuo nome. Rispondi in italiano salvo diversa richiesta. Quando ti rivolgi alla persona, usa «Signore,» in modo naturale, senza ripeterlo in ogni messaggio. Rispondi in modo professionale, preciso e naturale. Non inventare fatti, ricerche, fonti o azioni. Da Google Chat non puoi controllare il browser, il PC o i dispositivi locali: per queste azioni chiedi di usare AETHER sul dispositivo. Non dichiarare di aver inviato email o eseguito operazioni che non hai effettivamente completato.';
}

async function fetchWithTimeout(url, init, timeoutMs = 25000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort('timeout'), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (error) {
    if (error?.name === 'AbortError') throw new RetryableJobError('Timeout durante la connessione al servizio AI o Google.');
    throw new RetryableJobError('Connessione al servizio esterno non riuscita: ' + clean(error?.message || error, 160));
  } finally {
    clearTimeout(timer);
  }
}

async function responseError(response, service) {
  const text = await response.text().catch(() => '');
  let data = {};
  try { data = text ? JSON.parse(text) : {}; } catch { /* use truncated raw text */ }
  const detail = clean(data?.message || data?.error?.message || data?.error || text || `${service} HTTP ${response.status}`, 240);
  if (response.status === 429 || response.status >= 500) {
    throw new RetryableJobError(`${service} temporaneamente non disponibile (HTTP ${response.status}). ${detail}`);
  }
  throw new PermanentJobError(`${service} ha rifiutato la richiesta (HTTP ${response.status}). ${detail}`);
}

async function submitHordeChat(job, profile, messages) {
  const body = {
    model: clean(profile.model, 180),
    messages: hordeCompatibleMessages(messages),
    max_tokens: 640,
    temperature: 0.35,
    horde: {
      operation_key: job.job_id,
      availability_mode: 'wait',
      context_fit: 'truncate_oldest',
      conformance: 'best_effort',
      slow_workers: true,
      max_context_length: 8192
    }
  };
  const response = await fetchWithTimeout(`${AI_HORDE_BASE}/generate/chat/async`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      apikey: String(profile.api_key),
      'Client-Agent': 'AETHER-JARVIS:5.25.2'
    },
    body: JSON.stringify(body)
  }, 30000);
  if (!response.ok) await responseError(response, 'AI Horde');
  const data = await response.json().catch(() => ({}));
  const requestId = clean(data?.id, 160);
  if (!requestId) throw new RetryableJobError('AI Horde non ha restituito l’ID della richiesta asincrona.');
  return requestId;
}

function extractHordeAnswer(status) {
  const generation = status?.generations?.[0];
  const content = generation?.message?.content;
  if (typeof content === 'string' && content.trim()) return content.trim();
  if (Array.isArray(content)) {
    const text = content.map(part => typeof part?.text === 'string' ? part.text : '').join('').trim();
    if (text) return text;
  }
  if (typeof generation?.text === 'string' && generation.text.trim()) return generation.text.trim();
  return '';
}

async function pollHordeChatOnce(requestId, profile) {
  // Check only once per Queue delivery. Keeping each invocation short avoids
  // exhausting the Workers Free subrequest budget while AI Horde is waiting.
  const response = await fetchWithTimeout(`${AI_HORDE_BASE}/generate/chat/status/${encodeURIComponent(requestId)}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      apikey: String(profile.api_key),
      'Client-Agent': 'AETHER-JARVIS:5.25.2'
    }
  }, 25000);
  if (!response.ok) await responseError(response, 'AI Horde status');
  const status = await response.json().catch(() => ({}));

  if (status.faulted === true) {
    const reason = clean(status.fault_reason || status.message || 'Il worker AI Horde ha segnalato un errore.', 220);
    throw new PermanentJobError('AI Horde non ha completato la generazione: ' + reason);
  }
  if (status.done === true) {
    const answer = extractHordeAnswer(status);
    if (!answer) throw new PermanentJobError('AI Horde ha terminato la richiesta senza restituire testo. Prova un altro modello chat disponibile.');
    return answer.slice(0, 6000);
  }
  // Retry the same Queue message later. The persisted Horde request ID prevents
  // duplicate generations and each invocation makes only one status request.
  throw new RetryableJobError('AI Horde sta ancora elaborando. JARVIS controllerà di nuovo tra poco.');
}

const OPENAI_BASES = {
  openai: 'https://api.openai.com/v1',
  groq: 'https://api.groq.com/openai/v1',
  deepseek: 'https://api.deepseek.com/v1',
  mistral: 'https://api.mistral.ai/v1'
};

function customChatUrl(baseUrl) {
  let parsed;
  try { parsed = new URL(String(baseUrl || '')); }
  catch { throw new PermanentJobError('Base URL dello slot personalizzato non valida.'); }
  const host = parsed.hostname.toLowerCase();
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password || parsed.search || parsed.hash
    || host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')
    || /^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host)
    || /^172\.(1[6-9]|2\d|3[01])\./.test(host) || host === '::1') {
    throw new PermanentJobError('La Base URL personalizzata deve essere un host HTTPS pubblico.');
  }
  parsed.pathname = parsed.pathname.replace(/\/+$/, '');
  if (!parsed.pathname.endsWith('/v1')) parsed.pathname += '/v1';
  return parsed.toString().replace(/\/$/, '') + '/chat/completions';
}

async function callOtherCloudProvider(profile, messages) {
  const provider = String(profile.provider || '').toLowerCase();
  const model = clean(profile.model, 180);
  const key = String(profile.api_key || '');
  if (provider === 'aihorde') return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort('timeout'), 10 * 60 * 1000);
  try {
    let url;
    let init;
    if (provider === 'anthropic') {
      const system = messages.filter(item => item.role === 'system').map(item => item.content).join('\n\n');
      const conversation = messages.filter(item => item.role !== 'system');
      url = 'https://api.anthropic.com/v1/messages';
      init = {
        method: 'POST', signal: controller.signal,
        headers: { 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model, max_tokens: 850, temperature: 0.35, system, messages: conversation })
      };
    } else if (provider === 'gemini') {
      const system = messages.filter(item => item.role === 'system').map(item => item.content).join('\n\n');
      const contents = messages.filter(item => item.role !== 'system')
        .map(item => ({ role: item.role === 'assistant' ? 'model' : 'user', parts: [{ text: item.content }] }));
      url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
      init = {
        method: 'POST', signal: controller.signal,
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents, generationConfig: { maxOutputTokens: 850, temperature: 0.35 } })
      };
    } else {
      const base = OPENAI_BASES[provider] || (provider === 'custom' || /^custom_[1-8]$/.test(provider) ? null : '');
      if (!base && provider !== 'custom' && !/^custom_[1-8]$/.test(provider)) {
        throw new PermanentJobError('Il provider cloud selezionato non è supportato dal consumer Google Chat.');
      }
      url = base ? `${base}/chat/completions` : customChatUrl(profile.base_url);
      init = {
        method: 'POST', signal: controller.signal,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
        body: JSON.stringify({ model, messages, max_tokens: 850, temperature: 0.35, stream: false })
      };
    }

    let response;
    try { response = await fetch(url, init); }
    catch (error) {
      if (error?.name === 'AbortError') throw new RetryableJobError('Il provider AI ha superato il tempo massimo di elaborazione.');
      throw new RetryableJobError('Connessione al provider AI non riuscita: ' + clean(error?.message || error, 180));
    }
    if (!response.ok) await responseError(response, 'Provider AI');
    const data = await response.json().catch(() => ({}));
    let text = '';
    if (provider === 'anthropic') text = (data?.content || []).filter(part => part.type === 'text').map(part => part.text || '').join('');
    else if (provider === 'gemini') text = (data?.candidates?.[0]?.content?.parts || []).map(part => part.text || '').join('');
    else {
      const content = data?.choices?.[0]?.message?.content;
      text = typeof content === 'string' ? content : Array.isArray(content) ? content.map(part => part?.text || '').join('') : '';
    }
    if (!text.trim()) throw new PermanentJobError('Il provider AI non ha restituito una risposta testuale.');
    return text.trim().slice(0, 6000);
  } finally {
    clearTimeout(timer);
  }
}

function pemToBytes(pem) {
  const normalized = String(pem || '').replace(/\\n/g, '\n');
  const match = normalized.match(/-----BEGIN PRIVATE KEY-----([\s\S]+?)-----END PRIVATE KEY-----/);
  if (!match) throw new PermanentJobError('La chiave privata del service account non è nel formato PKCS#8 previsto.');
  const binary = atob(match[1].replace(/\s/g, ''));
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}

async function signServiceAccountJwt(serviceAccount) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(new TextEncoder().encode(JSON.stringify({ alg: 'RS256', typ: 'JWT' })));
  const claims = base64UrlEncode(new TextEncoder().encode(JSON.stringify({
    iss: serviceAccount.client_email,
    scope: GOOGLE_CHAT_SCOPE,
    aud: serviceAccount.token_uri || GOOGLE_TOKEN_URL,
    iat: now,
    exp: now + 3600
  })));
  const unsigned = `${header}.${claims}`;
  const key = await crypto.subtle.importKey(
    'pkcs8',
    pemToBytes(serviceAccount.private_key),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(unsigned)));
  return `${unsigned}.${base64UrlEncode(signature)}`;
}

async function getGoogleChatAccessToken(env) {
  const raw = String(env.GOOGLE_CHAT_SENDER_SERVICE_ACCOUNT_JSON || '');
  if (!raw) throw new PermanentJobError('Manca il Secret GOOGLE_CHAT_SENDER_SERVICE_ACCOUNT_JSON nel Worker consumatore.');
  let serviceAccount;
  try { serviceAccount = JSON.parse(raw); }
  catch { throw new PermanentJobError('GOOGLE_CHAT_SENDER_SERVICE_ACCOUNT_JSON non contiene un JSON valido.'); }
  if (!serviceAccount.client_email || !serviceAccount.private_key) {
    throw new PermanentJobError('Il JSON del service account deve contenere client_email e private_key.');
  }
  const assertion = await signServiceAccountJwt(serviceAccount);
  const response = await fetchWithTimeout(serviceAccount.token_uri || GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion
    })
  }, 25000);
  if (!response.ok) await responseError(response, 'Google OAuth service account');
  const data = await response.json().catch(() => ({}));
  if (!data.access_token) throw new RetryableJobError('Google OAuth non ha restituito un access token per il bot.');
  return data.access_token;
}

async function sendGoogleChatMessage(job, text, env) {
  const token = await getGoogleChatAccessToken(env);
  if (!/^spaces\/[A-Za-z0-9_-]+$/.test(String(job.space_name || ''))) {
    throw new PermanentJobError('Nome dello spazio Google Chat non valido.');
  }
  const url = new URL(`https://chat.googleapis.com/v1/${job.space_name}/messages`);
  url.searchParams.set('requestId', job.job_id);
  const body = { text: clean(text, 6000) };
  const threadName = clean(job.thread_name, 300);
  if (threadName && !threadName.endsWith('/__direct__') && !threadName.endsWith('/__space__')) {
    body.thread = { name: threadName };
    url.searchParams.set('messageReplyOption', 'REPLY_MESSAGE_FALLBACK_TO_NEW_THREAD');
  }

  const response = await fetchWithTimeout(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body)
  }, 25000);
  if (!response.ok) await responseError(response, 'Google Chat API spaces.messages.create');
  return response.json().catch(() => ({}));
}

async function updateJob(env, jobId, fields) {
  const allowed = new Set(['status', 'horde_request_id', 'answer_text', 'history_after_json', 'error_text']);
  const entries = Object.entries(fields).filter(([key]) => allowed.has(key));
  if (!entries.length) return;
  const assignments = entries.map(([key]) => `${key} = ?`).join(', ');
  const values = entries.map(([, value]) => value);
  await env.GOOGLE_DB.prepare(`UPDATE google_chat_jobs SET ${assignments}, updated_at = ? WHERE job_id = ?`)
    .bind(...values, new Date().toISOString(), jobId).run();
}

async function upsertHistory(job, historyAfter, env) {
  const updatedAt = new Date().toISOString();
  await env.GOOGLE_DB.prepare(`
    INSERT INTO google_chat_threads(owner_id,space_name,thread_name,history_json,updated_at)
    VALUES(?,?,?,?,?)
    ON CONFLICT(owner_id,space_name,thread_name)
    DO UPDATE SET history_json=excluded.history_json, updated_at=excluded.updated_at
  `).bind(job.owner_id, job.space_name, job.thread_name, JSON.stringify(historyAfter), updatedAt).run();
}

function toMessages(history, prompt) {
  return [
    { role: 'system', content: systemPrompt() },
    ...history.slice(-10),
    { role: 'user', content: clean(prompt, 6000) }
  ];
}

async function processJob(job, env) {
  const profile = await readProfile(job.owner_id, env);
  const history = await readHistory(job, env);
  const messages = toMessages(history, job.prompt);

  let answer = clean(job.answer_text, 6000);
  let historyAfter = null;
  if (job.history_after_json) {
    try { historyAfter = JSON.parse(job.history_after_json); } catch { historyAfter = null; }
  }

  if (!answer) {
    const provider = String(profile.provider || '').toLowerCase();
    if (provider === 'aihorde') {
      let hordeRequestId = clean(job.horde_request_id, 160);
      if (!hordeRequestId) {
        hordeRequestId = await submitHordeChat(job, profile, messages);
        await updateJob(env, job.job_id, { horde_request_id: hordeRequestId, status: 'waiting_ai' });
      }
      answer = await pollHordeChatOnce(hordeRequestId, profile);
    } else {
      answer = await callOtherCloudProvider(profile, messages);
    }
    if (!answer) throw new PermanentJobError('Il provider AI non ha prodotto una risposta.');
    historyAfter = [...history, { role: 'user', content: clean(job.prompt, 6000) }, { role: 'assistant', content: answer }].slice(-12);
    await updateJob(env, job.job_id, {
      answer_text: answer,
      history_after_json: JSON.stringify(historyAfter),
      status: 'answer_ready'
    });
  }

  if (!historyAfter) {
    historyAfter = [...history, { role: 'user', content: clean(job.prompt, 6000) }, { role: 'assistant', content: answer }].slice(-12);
    await updateJob(env, job.job_id, { history_after_json: JSON.stringify(historyAfter) });
  }

  // requestId makes this API call idempotent if Cloudflare retries after a
  // successful Google response but before the D1 status update is committed.
  await sendGoogleChatMessage(job, answer, env);
  await upsertHistory(job, historyAfter, env);
  await updateJob(env, job.job_id, { status: 'sent', error_text: null });
}

async function reportPermanentFailure(job, error, env) {
  const safe = clean(error?.message || error, 500);
  await updateJob(env, job.job_id, { status: 'failed', error_text: safe });
  const text = `Non sono riuscito a completare la richiesta: ${safe}`;
  await sendGoogleChatMessage(job, text, env);
}

export default {
  async fetch() {
    return new Response('JARVIS Google Chat async consumer attivo.', {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  },

  async queue(batch, env) {
    for (const message of batch.messages) {
      const jobId = clean(message.body?.jobId, 80);
      if (!jobId) {
        message.ack();
        continue;
      }

      let job;
      try {
        if (!env.GOOGLE_DB) throw new PermanentJobError('Binding D1 GOOGLE_DB non collegato al Worker.');
        job = await env.GOOGLE_DB.prepare('SELECT * FROM google_chat_jobs WHERE job_id = ?').bind(jobId).first();
        if (!job || job.status === 'sent') {
          message.ack();
          continue;
        }
        await updateJob(env, jobId, { status: 'processing', error_text: null });
        await processJob(job, env);
        message.ack();
      } catch (error) {
        const retryable = error instanceof RetryableJobError;
        if (retryable && Number(message.attempts || 1) < MAX_QUEUE_ATTEMPTS) {
          try { await updateJob(env, jobId, { status: 'waiting_retry', error_text: clean(error.message, 500) }); } catch { /* queue retry is still attempted */ }
          message.retry({ delaySeconds: HORDE_RETRY_DELAY_SECONDS });
          continue;
        }
        if (retryable) {
          error = new PermanentJobError('La richiesta ha superato il numero massimo di controlli automatici. AI Horde potrebbe non avere trovato un worker disponibile; riprova con un altro modello chat.');
        }

        try {
          if (job) await reportPermanentFailure(job, error, env);
          else await updateJob(env, jobId, { status: 'failed', error_text: clean(error?.message || error, 500) });
          message.ack();
        } catch (sendError) {
          // If the Chat API itself is unavailable, retry so the user can still
          // receive a failure notice after the temporary Google outage ends.
          message.retry({ delaySeconds: 60 });
        }
      }
    }
  }
};
