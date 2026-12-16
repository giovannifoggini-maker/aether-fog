function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    }
  });
}

function cleanText(value, max = 6000) {
  return String(value || '').replace(/\u0000/g, '').trim().slice(0, max);
}

export async function verifyGoogleChat(request, env) {
  const token = String(request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token || token.length > 8192) return false;

  const endpoint = String(env.GOOGLE_CHAT_EVENTS_URL || new URL('/api/google-chat/events', request.url).href);
  const infoUrl = new URL('https://oauth2.googleapis.com/tokeninfo');
  infoUrl.searchParams.set('id_token', token);

  let response;
  try {
    response = await fetch(infoUrl, { headers: { Accept: 'application/json' } });
  } catch {
    return false;
  }
  if (!response.ok) return false;

  const claims = await response.json().catch(() => ({}));
  const email = String(claims.email || '').toLowerCase();
  const expectedEmail = String(env.GOOGLE_CHAT_SERVICE_ACCOUNT_EMAIL || 'chat@system.gserviceaccount.com').toLowerCase();
  const emailVerified = claims.email_verified === true || claims.email_verified === 'true';

  return (claims.iss === 'https://accounts.google.com' || claims.iss === 'accounts.google.com')
    && claims.aud === endpoint
    && emailVerified
    && email === expectedEmail
    && Number(claims.exp) > Math.floor(Date.now() / 1000);
}

/**
 * Google Chat Workspace Add-on events use event.chat.messagePayload and
 * expect hostAppDataAction responses. Legacy Chat apps use event.message.
 * Both input shapes are retained for compatibility.
 */
export function normalizeGoogleChatEvent(event) {
  const chat = event?.chat && typeof event.chat === 'object' ? event.chat : null;
  if (chat) {
    if (chat.addedToSpacePayload) {
      return {
        format: 'addon',
        type: 'ADDED_TO_SPACE',
        message: {},
        space: chat.addedToSpacePayload.space || chat.space || {},
        threadName: ''
      };
    }
    if (chat.removedFromSpacePayload) {
      return {
        format: 'addon',
        type: 'REMOVED_FROM_SPACE',
        message: {},
        space: chat.removedFromSpacePayload.space || chat.space || {},
        threadName: ''
      };
    }
    const payload = chat.messagePayload || chat.appCommandPayload || null;
    if (payload) {
      const message = payload.message || {};
      return {
        format: 'addon',
        type: chat.messagePayload ? 'MESSAGE' : 'APP_COMMAND',
        message,
        space: payload.space || chat.space || {},
        threadName: cleanText(message.thread?.name || payload.thread?.name, 300)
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

function isDirectMessage(space) {
  return space?.singleUserBotDm === true
    || space?.spaceType === 'DIRECT_MESSAGE'
    || space?.type === 'DM';
}

function isMentioned(message, text) {
  return /\bjarvis\b/i.test(text)
    || Boolean(message?.mention?.length)
    || Boolean(message?.annotations?.some?.(item => item?.type === 'USER_MENTION'));
}

function replyInThread(text, threadName, isDirect) {
  const message = { text };
  if (threadName) message.thread = { name: threadName };
  return message;
}

export async function onRequestPost({ request, env }) {
  if (!await verifyGoogleChat(request, env)) {
    return json({ error: 'Richiesta Google Chat non autenticata.' }, 401);
  }

  let event;
  try {
    event = await request.json();
  } catch {
    return json({ error: 'JSON non valido.' }, 400);
  }

  const normalized = normalizeGoogleChatEvent(event);
  const { format, type, message } = normalized;
  const space = normalized.space || {};

  if (type === 'ADDED_TO_SPACE') {
    return eventJson(format, {
      text: 'Ciao! Sono JARVIS di FogLabs. In questo messaggio diretto puoi scrivermi normalmente. Negli spazi di gruppo, menzionami con @JARVIS.'
    });
  }
  if (type === 'REMOVED_FROM_SPACE' || type === 'OTHER') return json({});
  if (type !== 'MESSAGE' && type !== 'APP_COMMAND') return json({});
  if (message.sender?.type === 'BOT') return json({});

  const spaceName = cleanText(space.name, 250);
  const originalThreadName = normalized.threadName;
  const direct = isDirectMessage(space);
  const fullText = cleanText(message.text || message.argumentText, 6000);
  const raw = cleanText(message.argumentText || message.text, 6000);
  if (!raw && !fullText) return json({});

  if (!spaceName || !/^spaces\/[A-Za-z0-9_-]+$/.test(spaceName)) {
    return eventJson(format, { text: 'Non riesco a identificare la conversazione Google Chat. Riprova in un nuovo messaggio.' });
  }

  const ownerId = String(env.FOGLABS_OWNER_CODE || 'FogLabs-JARVIS');
  const threadKey = originalThreadName
    || (direct ? `${spaceName}/threads/__direct__` : `${spaceName}/threads/__space__`);

  const mentioned = isMentioned(message, fullText);
  if (!direct && type !== 'APP_COMMAND' && !mentioned && !originalThreadName) return json({});

  const prompt = (raw || fullText).replace(/^\s*@?jarvis[\s,:-]*/i, '').trim() || 'Ciao JARVIS.';
  if (!env.GOOGLE_DB) {
    return eventJson(format, { text: 'JARVIS ha ricevuto il messaggio, ma il database GOOGLE_DB non è collegato.' });
  }
  if (!env.GOOGLE_CHAT_QUEUE || typeof env.GOOGLE_CHAT_QUEUE.send !== 'function') {
    return eventJson(format, { text: 'JARVIS ha ricevuto il messaggio, ma la coda asincrona non è ancora collegata a Cloudflare.' });
  }

  const jobId = crypto.randomUUID();
  const messageName = cleanText(message.name, 300) || null;
  const now = new Date().toISOString();

  try {
    const inserted = await env.GOOGLE_DB.prepare(`
      INSERT OR IGNORE INTO google_chat_jobs
        (job_id, owner_id, space_name, thread_name, is_direct_message, prompt, message_name, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'queued', ?, ?)
    `).bind(
      jobId,
      ownerId,
      spaceName,
      threadKey,
      direct ? 1 : 0,
      prompt,
      messageName,
      now,
      now
    ).run();

    const changes = Number(inserted?.meta?.changes || 0);
    if (changes === 0) {
      return eventJson(format, replyInThread('Ho già ricevuto questo messaggio e lo sto gestendo.', originalThreadName, direct));
    }

    try {
      await env.GOOGLE_CHAT_QUEUE.send({ jobId });
    } catch (queueError) {
      await env.GOOGLE_DB.prepare(`UPDATE google_chat_jobs SET status='failed', error_text=?, updated_at=? WHERE job_id=?`)
        .bind('Impossibile inserire la richiesta nella coda Cloudflare.', new Date().toISOString(), jobId).run();
      return eventJson(format, replyInThread('Ho ricevuto la richiesta, ma il servizio di elaborazione non è disponibile. Riprova tra poco.', originalThreadName, direct));
    }

    // Acknowledge immediately. The Queue consumer posts the final answer later
    // through Google Chat API, avoiding the 30-second interaction deadline.
    return eventJson(format, replyInThread('Richiesta ricevuta. Sto aspettando il mio worker AI Horde e ti risponderò qui appena la risposta sarà pronta.', originalThreadName, direct));
  } catch (error) {
    const rawMessage = String(error?.message || error).toLowerCase();
    const userMessage = rawMessage.includes('no such table')
      ? 'Manca la tabella google_chat_jobs. Esegui la migrazione 0005_google_chat_jobs.sql nel database aether-prime.'
      : 'Non riesco ad accodare la richiesta in questo momento. Riprova tra poco.';
    return eventJson(format, replyInThread(userMessage, originalThreadName, direct));
  }
}
