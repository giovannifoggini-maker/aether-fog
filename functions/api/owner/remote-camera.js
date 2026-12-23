import { json, isSameOriginRequest, verifyOwnerSession } from '../_shared.js';

const MAX_IMAGE_CHARS = 380_000;
const MAX_VIDEO_CHARS = 850_000;
const MAX_BODY_CHARS = 950_000;
const PAIR_CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

const REMOTE_REVIEW_COLUMNS = [
  ['frame_mime_type', 'TEXT'],
  ['frame_client_id', 'TEXT'],
  ['review_seq', 'INTEGER NOT NULL DEFAULT 0'],
  ['review_client_id', 'TEXT'],
  ['review_status', 'TEXT'],
  ['review_summary', 'TEXT'],
  ['reviewed_at_ms', 'INTEGER']
];

// D1 schema repair: older deployments may have the base table but lack one
// or more video-review columns. Cache a successful check per Worker isolate so
// the phone's frequent status polls do not repeat PRAGMA on every request.
let remoteReviewSchemaReady = false;
let remoteReviewSchemaPromise = null;
async function ensureRemoteReviewSchema(db) {
  if (remoteReviewSchemaReady) return true;
  if (remoteReviewSchemaPromise) return remoteReviewSchemaPromise;
  remoteReviewSchemaPromise = (async () => {
  const inspect = async () => {
    const result = await db.prepare('PRAGMA table_info(prime_remote_camera_sessions)').all();
    return new Set((result?.results || []).map(column => String(column.name || '').toLowerCase()));
  };
  let columns = await inspect();
  if (!columns.has('session_id')) {
    throw new Error('Tabella base mancante: applica prima migrations/0006_remote_camera.sql al database collegato ad AETHER_DB.');
  }
  for (const [name, definition] of REMOTE_REVIEW_COLUMNS) {
    if (columns.has(name)) continue;
    try {
      await db.prepare(`ALTER TABLE prime_remote_camera_sessions ADD COLUMN ${name} ${definition}`).run();
      columns.add(name);
    } catch (error) {
      // Another request may have added the same column at the same time.
      columns = await inspect();
      if (!columns.has(name)) throw error;
    }
  }
  return true;
  })();
  try {
    await remoteReviewSchemaPromise;
    remoteReviewSchemaReady = true;
    return true;
  } catch (error) {
    remoteReviewSchemaPromise = null;
    throw error;
  }
}

function bearer(request) {
  return String(request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
}
function clean(value, max = 120) {
  return String(value ?? '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, max);
}
function randomText(length = 40) {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, byte => PAIR_CODE_ALPHABET[byte % PAIR_CODE_ALPHABET.length]).join('');
}
function randomToken(bytes = 32) {
  return Array.from(crypto.getRandomValues(new Uint8Array(bytes)), byte => byte.toString(16).padStart(2, '0')).join('');
}
async function sha256(value) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(value))));
  return Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('');
}
function dbMissing() {
  return json({ ok: false, code: 'D1_NOT_CONFIGURED', error: 'Remote Lab Camera richiede AETHER_DB e la tabella base migrations/0006_remote_camera.sql. Le colonne di revisione video vengono verificate e riparate automaticamente.' }, 503);
}
async function ownerFromRequest(request, env) {
  return await verifyOwnerSession(bearer(request), env) || null;
}
async function readBody(request, maxChars = MAX_BODY_CHARS) {
  const length = Number(request.headers.get('Content-Length') || 0);
  if (length > maxChars) throw Object.assign(new Error('Segmento video troppo grande.'), { status: 413 });
  const raw = await request.text();
  if (raw.length > maxChars) throw Object.assign(new Error('Segmento video troppo grande.'), { status: 413 });
  try { return JSON.parse(raw || '{}'); }
  catch { throw Object.assign(new Error('JSON non valido.'), { status: 400 }); }
}
async function findPhoneSession(db, sessionId, token) {
  const tokenHash = await sha256(token);
  const row = await db.prepare(`SELECT session_id,owner_id,status,expires_at_ms,frame_data_url,frame_seq
    FROM prime_remote_camera_sessions WHERE session_id = ? AND phone_token_hash = ? LIMIT 1`)
    .bind(sessionId, tokenHash).first();
  return row || null;
}
function validSessionId(value) { return /^[0-9a-f-]{36}$/i.test(String(value || '')); }

export async function onRequestGet({ request, env }) {
  if (!isSameOriginRequest(request)) return json({ ok: false, error: 'Origine non consentita.' }, 403);
  if (!env.AETHER_DB) return dbMissing();
  const url = new URL(request.url);
  const action = clean(url.searchParams.get('action') || 'poll', 24);
  const sessionId = clean(url.searchParams.get('sessionId') || '', 64);
  if (!validSessionId(sessionId)) return json({ ok: false, error: 'ID sessione non valido.' }, 400);
  const now = Date.now();
  try {
    if (action === 'phone-status') {
      const phoneToken = clean(request.headers.get('X-Remote-Camera-Token') || '', 160);
      if (phoneToken.length < 48) return json({ ok: false, error: 'Token telefono non valido.' }, 401);
      const phoneRow = await findPhoneSession(env.AETHER_DB, sessionId, phoneToken);
      if (!phoneRow) return json({ ok: false, error: 'Sessione telefono non trovata.' }, 404);
      await ensureRemoteReviewSchema(env.AETHER_DB);
      if (Number(phoneRow.expires_at_ms) <= now && phoneRow.status !== 'closed') {
        await env.AETHER_DB.prepare(`UPDATE prime_remote_camera_sessions SET status='expired',frame_data_url=NULL,frame_mime_type=NULL,frame_client_id=NULL WHERE session_id=?`).bind(sessionId).run();
        return json({ ok: true, state: 'expired', expiresAt: Number(phoneRow.expires_at_ms) });
      }
      if (phoneRow.status === 'paired') await env.AETHER_DB.prepare(`UPDATE prime_remote_camera_sessions SET last_seen_ms=? WHERE session_id=? AND phone_token_hash=? AND status='paired'`).bind(now, sessionId, await sha256(phoneToken)).run();
      const review = await env.AETHER_DB.prepare(`SELECT review_seq,review_client_id,review_status,review_summary,reviewed_at_ms
        FROM prime_remote_camera_sessions WHERE session_id=? AND phone_token_hash=? LIMIT 1`).bind(sessionId, await sha256(phoneToken)).first();
      return json({
        ok: true, state: phoneRow.status, expiresAt: Number(phoneRow.expires_at_ms),
        reviewSeq: Number(review?.review_seq || 0), reviewClientId: review?.review_client_id || '',
        reviewStatus: review?.review_status || '', reviewSummary: review?.review_summary || '',
        reviewedAt: Number(review?.reviewed_at_ms) || null
      });
    }
    const owner = await ownerFromRequest(request, env);
    if (!owner) return json({ ok: false, authorized: false, error: 'Sessione proprietario non valida o scaduta.' }, 401);
    await ensureRemoteReviewSchema(env.AETHER_DB);
    const row = await env.AETHER_DB.prepare(`SELECT session_id,status,expires_at_ms,last_seen_ms,frame_seq,frame_data_url,frame_captured_at_ms,frame_mime_type,frame_client_id
      FROM prime_remote_camera_sessions WHERE session_id = ? AND owner_id = ? LIMIT 1`)
      .bind(sessionId, owner.sub).first();
    if (!row) return json({ ok: false, error: 'Sessione Remote Lab Camera non trovata.' }, 404);
    if (Number(row.expires_at_ms) <= now && row.status !== 'closed') {
      await env.AETHER_DB.prepare(`UPDATE prime_remote_camera_sessions SET status='expired',frame_data_url=NULL,frame_mime_type=NULL,frame_client_id=NULL WHERE session_id=? AND owner_id=?`).bind(sessionId, owner.sub).run();
      return json({ ok: true, state: 'expired', frame: null });
    }
    if (action !== 'poll') return json({ ok: false, error: 'Azione GET non supportata.' }, 400);
    let frame = null;
    if (row.frame_data_url && Number(row.frame_seq) > Number(url.searchParams.get('after') || 0)) {
      frame = {
        seq: Number(row.frame_seq), clientId: String(row.frame_client_id || ''),
        mimeType: String(row.frame_mime_type || 'image/jpeg'),
        capturedAt: Number(row.frame_captured_at_ms) || now, mediaDataUrl: row.frame_data_url
      };
      await env.AETHER_DB.prepare(`UPDATE prime_remote_camera_sessions SET frame_data_url=NULL,frame_mime_type=NULL,frame_client_id=NULL WHERE session_id=? AND owner_id=? AND frame_seq=?`)
        .bind(sessionId, owner.sub, row.frame_seq).run();
    }
    return json({ ok: true, state: row.status, lastSeen: Number(row.last_seen_ms) || null, frame });
  } catch (error) {
    return json({ ok: false, error: 'Lettura Remote Lab Camera non riuscita: ' + String(error?.message || error).slice(0, 180) }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  if (!isSameOriginRequest(request)) return json({ ok: false, error: 'Origine non consentita.' }, 403);
  if (!env.AETHER_DB) return dbMissing();
  let body;
  try { body = await readBody(request); }
  catch (error) { return json({ ok: false, error: error.message }, error.status || 400); }
  const action = clean(body.action || '', 32);
  const now = Date.now();
  const db = env.AETHER_DB;

  try {
    if (action === 'create') {
      const owner = await ownerFromRequest(request, env);
      if (!owner) return json({ ok: false, authorized: false, error: 'Remote Lab Camera è riservata al profilo proprietario.' }, 401);
      await db.prepare(`DELETE FROM prime_remote_camera_sessions WHERE expires_at_ms < ? OR (status='closed' AND created_at_ms < ?)`).bind(now, now - 86_400_000).run();
      const sessionId = crypto.randomUUID();
      const code = randomText(12);
      const codeHash = await sha256(code);
      const expiresAt = now + 5 * 60_000;
      await db.prepare(`INSERT INTO prime_remote_camera_sessions
        (session_id,owner_id,pair_code_hash,phone_token_hash,status,created_at_ms,expires_at_ms,last_seen_ms,frame_seq,frame_data_url,frame_captured_at_ms)
        VALUES (?,?,?,NULL,'waiting',?,?,NULL,0,NULL,NULL)`)
        .bind(sessionId, owner.sub, codeHash, now, expiresAt).run();
      return json({ ok: true, sessionId, code, expiresAt, expiresIn: 300, purpose: 'foglab-remote-lab-camera' });
    }

    if (action === 'join') {
      const code = clean(body.code || '', 24).toUpperCase().replace(/\s+/g, '');
      if (!/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{12}$/.test(code)) return json({ ok: false, error: 'Codice di abbinamento non valido.' }, 400);
      const codeHash = await sha256(code);
      const row = await db.prepare(`SELECT session_id,expires_at_ms,status FROM prime_remote_camera_sessions WHERE pair_code_hash=? LIMIT 1`).bind(codeHash).first();
      if (!row || row.status !== 'waiting' || Number(row.expires_at_ms) <= now) return json({ ok: false, error: 'Codice scaduto, già usato o non valido. Genera un nuovo QR da Jarvis.' }, 404);
      const phoneToken = randomToken(32);
      const phoneTokenHash = await sha256(phoneToken);
      const expiresAt = now + 4 * 60 * 60_000;
      const result = await db.prepare(`UPDATE prime_remote_camera_sessions SET pair_code_hash=NULL,phone_token_hash=?,status='paired',expires_at_ms=?,last_seen_ms=?
        WHERE session_id=? AND pair_code_hash=? AND status='waiting' AND expires_at_ms>?`)
        .bind(phoneTokenHash, expiresAt, now, row.session_id, codeHash, now).run();
      if (Number(result?.meta?.changes || 0) !== 1) return json({ ok: false, error: 'Il codice è stato usato da un altro dispositivo. Genera un nuovo QR.' }, 409);
      return json({ ok: true, sessionId: row.session_id, phoneToken, expiresAt, purpose: 'foglab-remote-lab-camera' });
    }

    if (action === 'frame') {
      const sessionId = clean(body.sessionId || '', 64);
      const phoneToken = clean(request.headers.get('X-Remote-Camera-Token') || '', 160);
      if (!validSessionId(sessionId) || phoneToken.length < 48) return json({ ok: false, error: 'Sessione telefono non valida.' }, 401);
      const imageDataUrl = String(body.imageDataUrl || '');
      const mediaDataUrl = String(body.mediaDataUrl || '');
      const isImage = !!imageDataUrl;
      const media = isImage ? imageDataUrl : mediaDataUrl;
      let mimeType = isImage ? 'image/jpeg' : clean(body.mediaMimeType || '', 40).split(';')[0].toLowerCase();
      if (isImage) {
        if (imageDataUrl.length > MAX_IMAGE_CHARS || !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(imageDataUrl)) return json({ ok: false, error: 'Immagine non valida o troppo grande.' }, 413);
      } else {
        if (!['video/webm', 'video/mp4'].includes(mimeType) || media.length > MAX_VIDEO_CHARS || !new RegExp('^data:' + mimeType.replace('/', '\\/') + ';base64,[A-Za-z0-9+/]+={0,2}$').test(media)) {
          return json({ ok: false, error: 'Segmento video non valido. Il telefono deve inviare WebM o MP4 di breve durata.' }, 413);
        }
      }
      const session = await findPhoneSession(db, sessionId, phoneToken);
      if (!session || session.status !== 'paired' || Number(session.expires_at_ms) <= now) return json({ ok: false, error: 'Abbinamento scaduto. Ricollega il telefono da Jarvis.' }, 401);
      await ensureRemoteReviewSchema(db);
      const capturedAt = Math.max(0, Math.min(now + 60_000, Number(body.capturedAt) || now));
      const clientId = clean(body.clientId || crypto.randomUUID(), 64);
      if (!/^[a-zA-Z0-9._:-]{8,64}$/.test(clientId)) return json({ ok: false, error: 'Identificativo segmento non valido.' }, 400);
      const result = await db.prepare(`UPDATE prime_remote_camera_sessions SET frame_seq=frame_seq+1,frame_data_url=?,frame_mime_type=?,frame_client_id=?,frame_captured_at_ms=?,last_seen_ms=?,expires_at_ms=?
        WHERE session_id=? AND phone_token_hash=? AND status='paired' AND frame_data_url IS NULL AND expires_at_ms>?`)
        .bind(media, mimeType, clientId, capturedAt, now, now + 4 * 60 * 60_000, sessionId, await sha256(phoneToken), now).run();
      if (Number(result?.meta?.changes || 0) !== 1) return json({ ok: false, code: 'FRAME_PENDING', error: 'Jarvis sta ancora elaborando il segmento precedente. Attendi la revisione.' }, 409);
      const seqRow = await db.prepare(`SELECT frame_seq FROM prime_remote_camera_sessions WHERE session_id=? AND phone_token_hash=? LIMIT 1`).bind(sessionId, await sha256(phoneToken)).first();
      return json({ ok: true, accepted: true, seq: Number(seqRow?.frame_seq || 0), clientId, mimeType, message: isImage ? 'Snapshot inviato a Jarvis.' : 'Segmento video inviato a Jarvis per la revisione.' }, 202);
    }

    if (action === 'review') {
      const owner = await ownerFromRequest(request, env);
      if (!owner) return json({ ok: false, authorized: false, error: 'Solo il proprietario può registrare la revisione.' }, 401);
      const sessionId = clean(body.sessionId || '', 64);
      const seq = Number(body.seq);
      const clientId = clean(body.clientId || '', 64);
      const outcome = clean(body.outcome || '', 16);
      const summary = clean(body.summary || '', 900);
      if (!validSessionId(sessionId) || !Number.isInteger(seq) || seq < 1 || !/^[a-zA-Z0-9._:-]{8,64}$/.test(clientId) || !['important', 'discard', 'uncertain'].includes(outcome)) return json({ ok: false, error: 'Dati di revisione non validi.' }, 400);
      await ensureRemoteReviewSchema(db);
      const result = await db.prepare(`UPDATE prime_remote_camera_sessions SET review_seq=?,review_client_id=?,review_status=?,review_summary=?,reviewed_at_ms=?
        WHERE session_id=? AND owner_id=? AND frame_seq>=? AND status='paired'`)
        .bind(seq, clientId, outcome, summary, now, sessionId, owner.sub, seq).run();
      if (Number(result?.meta?.changes || 0) !== 1) return json({ ok: false, error: 'Sessione non trovata o revisione non più attuale.' }, 404);
      return json({ ok: true, reviewed: true, seq, clientId, outcome });
    }

    if (action === 'phone-close') {
      const sessionId = clean(body.sessionId || '', 64);
      const phoneToken = clean(request.headers.get('X-Remote-Camera-Token') || body.phoneToken || '', 160);
      if (!validSessionId(sessionId) || phoneToken.length < 48) return json({ ok: false, error: 'Sessione telefono non valida.' }, 401);
      const tokenHash = await sha256(phoneToken);
      const phoneRow = await findPhoneSession(db, sessionId, phoneToken);
      if (!phoneRow || phoneRow.status !== 'paired') return json({ ok: false, error: 'Sessione telefono non valida o già chiusa.' }, 401);
      await ensureRemoteReviewSchema(db);
      const result = await db.prepare(`UPDATE prime_remote_camera_sessions SET status='closed',frame_data_url=NULL,frame_mime_type=NULL,frame_client_id=NULL,last_seen_ms=? WHERE session_id=? AND phone_token_hash=? AND status='paired'`)
        .bind(now, sessionId, tokenHash).run();
      return json({ ok: true, closed: Number(result?.meta?.changes || 0) === 1 });
    }

    if (action === 'close') {
      const owner = await ownerFromRequest(request, env);
      if (!owner) return json({ ok: false, authorized: false, error: 'Sessione proprietario non valida.' }, 401);
      const sessionId = clean(body.sessionId || '', 64);
      if (!validSessionId(sessionId)) return json({ ok: false, error: 'ID sessione non valido.' }, 400);
      await ensureRemoteReviewSchema(db);
      await db.prepare(`UPDATE prime_remote_camera_sessions SET status='closed',pair_code_hash=NULL,frame_data_url=NULL,frame_mime_type=NULL,frame_client_id=NULL,last_seen_ms=? WHERE session_id=? AND owner_id=?`)
        .bind(now, sessionId, owner.sub).run();
      return json({ ok: true, closed: true });
    }

    return json({ ok: false, error: 'Azione Remote Lab Camera non riconosciuta.' }, 400);
  } catch (error) {
    return json({ ok: false, error: 'Operazione Remote Lab Camera non riuscita: ' + String(error?.message || error).slice(0, 180) }, 500);
  }
}
