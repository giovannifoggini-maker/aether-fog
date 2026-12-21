import { json, isSameOriginRequest, verifyOwnerSession } from '../_shared.js';

const MAX_FRAME_CHARS = 380_000;
const PAIR_CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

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
  return json({ ok: false, code: 'D1_NOT_CONFIGURED', error: 'Remote Scanner richiede il database D1 collegato con binding AETHER_DB e la migrazione 0006_remote_camera.sql.' }, 503);
}
async function ownerFromRequest(request, env) {
  const owner = await verifyOwnerSession(bearer(request), env);
  return owner || null;
}
async function readBody(request, maxChars = 430_000) {
  const length = Number(request.headers.get('Content-Length') || 0);
  if (length > maxChars) throw Object.assign(new Error('Richiesta troppo grande.'), { status: 413 });
  const raw = await request.text();
  if (raw.length > maxChars) throw Object.assign(new Error('Richiesta troppo grande.'), { status: 413 });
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

export async function onRequestGet({ request, env }) {
  if (!isSameOriginRequest(request)) return json({ ok: false, error: 'Origine non consentita.' }, 403);
  if (!env.AETHER_DB) return dbMissing();
  const url = new URL(request.url);
  const action = clean(url.searchParams.get('action') || 'poll', 24);
  const sessionId = clean(url.searchParams.get('sessionId') || '', 64);
  if (!/^[0-9a-f-]{36}$/i.test(sessionId)) return json({ ok: false, error: 'ID sessione non valido.' }, 400);
  const now = Date.now();
  try {
    if (action === 'phone-status') {
      const phoneToken = clean(request.headers.get('X-Remote-Camera-Token') || '', 160);
      if (phoneToken.length < 48) return json({ ok: false, error: 'Token telefono non valido.' }, 401);
      const phoneRow = await findPhoneSession(env.AETHER_DB, sessionId, phoneToken);
      if (!phoneRow) return json({ ok: false, error: 'Sessione telefono non trovata.' }, 404);
      if (Number(phoneRow.expires_at_ms) <= now && phoneRow.status !== 'closed') {
        await env.AETHER_DB.prepare(`UPDATE prime_remote_camera_sessions SET status='expired',frame_data_url=NULL WHERE session_id=?`).bind(sessionId).run();
        return json({ ok: true, state: 'expired', expiresAt: Number(phoneRow.expires_at_ms) });
      }
      if (phoneRow.status === 'paired') await env.AETHER_DB.prepare(`UPDATE prime_remote_camera_sessions SET last_seen_ms=? WHERE session_id=? AND phone_token_hash=? AND status='paired'`).bind(now, sessionId, await sha256(phoneToken)).run();
      return json({ ok: true, state: phoneRow.status, expiresAt: Number(phoneRow.expires_at_ms) });
    }
    const owner = await ownerFromRequest(request, env);
    if (!owner) return json({ ok: false, authorized: false, error: 'Sessione proprietario non valida o scaduta.' }, 401);
    const row = await env.AETHER_DB.prepare(`SELECT session_id,status,expires_at_ms,last_seen_ms,frame_seq,frame_data_url,frame_captured_at_ms
      FROM prime_remote_camera_sessions WHERE session_id = ? AND owner_id = ? LIMIT 1`)
      .bind(sessionId, owner.sub).first();
    if (!row) return json({ ok: false, error: 'Sessione Remote Scanner non trovata.' }, 404);
    if (Number(row.expires_at_ms) <= now && row.status !== 'closed') {
      await env.AETHER_DB.prepare(`UPDATE prime_remote_camera_sessions SET status='expired',frame_data_url=NULL WHERE session_id=? AND owner_id=?`).bind(sessionId, owner.sub).run();
      return json({ ok: true, state: 'expired', frame: null });
    }
    if (action !== 'poll') return json({ ok: false, error: 'Azione GET non supportata.' }, 400);
    let frame = null;
    if (row.frame_data_url && Number(row.frame_seq) > Number(url.searchParams.get('after') || 0)) {
      frame = { seq: Number(row.frame_seq), capturedAt: Number(row.frame_captured_at_ms) || now, imageDataUrl: row.frame_data_url };
      await env.AETHER_DB.prepare(`UPDATE prime_remote_camera_sessions SET frame_data_url=NULL WHERE session_id=? AND owner_id=? AND frame_seq=?`)
        .bind(sessionId, owner.sub, row.frame_seq).run();
    }
    return json({ ok: true, state: row.status, lastSeen: Number(row.last_seen_ms) || null, frame });
  } catch (error) {
    return json({ ok: false, error: 'Lettura Remote Scanner non riuscita: ' + String(error?.message || error).slice(0, 180) }, 500);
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
      if (!owner) return json({ ok: false, authorized: false, error: 'Remote Scanner è riservato al profilo proprietario.' }, 401);
      await db.prepare(`DELETE FROM prime_remote_camera_sessions WHERE expires_at_ms < ? OR (status='closed' AND created_at_ms < ?)`)
        .bind(now, now - 86_400_000).run();
      const sessionId = crypto.randomUUID();
      const code = randomText(12);
      const codeHash = await sha256(code);
      const createdAt = now;
      const expiresAt = now + 5 * 60_000;
      await db.prepare(`INSERT INTO prime_remote_camera_sessions
        (session_id,owner_id,pair_code_hash,phone_token_hash,status,created_at_ms,expires_at_ms,last_seen_ms,frame_seq,frame_data_url,frame_captured_at_ms)
        VALUES (?,?,?,NULL,'waiting',?,?,NULL,0,NULL,NULL)`)
        .bind(sessionId, owner.sub, codeHash, createdAt, expiresAt).run();
      return json({ ok: true, sessionId, code, expiresAt, expiresIn: 300, purpose: 'remote-phone-scanner' });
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
      return json({ ok: true, sessionId: row.session_id, phoneToken, expiresAt, purpose: 'remote-phone-scanner' });
    }

    if (action === 'frame') {
      const sessionId = clean(body.sessionId || '', 64);
      const phoneToken = clean(request.headers.get('X-Remote-Camera-Token') || '', 160);
      const imageDataUrl = String(body.imageDataUrl || '');
      if (!/^[0-9a-f-]{36}$/i.test(sessionId) || phoneToken.length < 48) return json({ ok: false, error: 'Sessione telefono non valida.' }, 401);
      if (imageDataUrl.length > MAX_FRAME_CHARS || !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(imageDataUrl)) {
        return json({ ok: false, error: 'Immagine non valida o troppo grande. Riduci qualità o risoluzione sul telefono.' }, 413);
      }
      const session = await findPhoneSession(db, sessionId, phoneToken);
      if (!session || session.status !== 'paired' || Number(session.expires_at_ms) <= now) return json({ ok: false, error: 'Abbinamento scaduto. Ricollega il telefono da Jarvis.' }, 401);
      const capturedAt = Math.max(0, Math.min(now + 60_000, Number(body.capturedAt) || now));
      const result = await db.prepare(`UPDATE prime_remote_camera_sessions SET frame_seq=frame_seq+1,frame_data_url=?,frame_captured_at_ms=?,last_seen_ms=?,expires_at_ms=?
        WHERE session_id=? AND phone_token_hash=? AND status='paired' AND frame_data_url IS NULL AND expires_at_ms>?`)
        .bind(imageDataUrl, capturedAt, now, now + 4 * 60 * 60_000, sessionId, await sha256(phoneToken), now).run();
      if (Number(result?.meta?.changes || 0) !== 1) return json({ ok: false, code: 'FRAME_PENDING', error: 'Jarvis sta ancora ricevendo lo scatto precedente. Attendi un momento e riprova.' }, 409);
      return json({ ok: true, accepted: true, message: 'Scatto inviato a Jarvis.' }, 202);
    }

    if (action === 'phone-close') {
      const sessionId = clean(body.sessionId || '', 64);
      const phoneToken = clean(request.headers.get('X-Remote-Camera-Token') || body.phoneToken || '', 160);
      if (!/^[0-9a-f-]{36}$/i.test(sessionId) || phoneToken.length < 48) return json({ ok: false, error: 'Sessione telefono non valida.' }, 401);
      const tokenHash = await sha256(phoneToken);
      const result = await db.prepare(`UPDATE prime_remote_camera_sessions SET status='closed',frame_data_url=NULL,last_seen_ms=? WHERE session_id=? AND phone_token_hash=? AND status='paired'`)
        .bind(now, sessionId, tokenHash).run();
      return json({ ok: true, closed: Number(result?.meta?.changes || 0) === 1 });
    }

    if (action === 'close') {
      const owner = await ownerFromRequest(request, env);
      if (!owner) return json({ ok: false, authorized: false, error: 'Sessione proprietario non valida.' }, 401);
      const sessionId = clean(body.sessionId || '', 64);
      if (!/^[0-9a-f-]{36}$/i.test(sessionId)) return json({ ok: false, error: 'ID sessione non valido.' }, 400);
      await db.prepare(`UPDATE prime_remote_camera_sessions SET status='closed',pair_code_hash=NULL,frame_data_url=NULL,last_seen_ms=? WHERE session_id=? AND owner_id=?`)
        .bind(now, sessionId, owner.sub).run();
      return json({ ok: true, closed: true });
    }

    return json({ ok: false, error: 'Azione Remote Scanner non riconosciuta.' }, 400);
  } catch (error) {
    return json({ ok: false, error: 'Operazione Remote Scanner non riuscita: ' + String(error?.message || error).slice(0, 180) }, 500);
  }
}
