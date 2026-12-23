import { json, isSameOriginRequest, verifyPrimeSession } from '../_shared.js';

const ALLOWED_KINDS = new Set(['memory', 'knowledge', 'automation', 'task', 'vault']);
const ALLOWED_AUTOMATIONS = new Set([
  'open_prime', 'open_memory', 'open_radar', 'open_design', 'open_dev',
  'open_3d', 'open_ai', 'open_comms', 'open_devices', 'open_cad', 'open_data', 'open_circuits', 'open_scanner', 'open_qr', 'open_image', 'open_pdf', 'open_calc', 'check_status'
]);
const MAX_BODY = 900 * 1024;

function bearer(request) {
  return String(request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
}
function cleanText(value, max) {
  return String(value ?? '').replace(/\u0000/g, '').trim().slice(0, max);
}
function safeMeta(value, kind) {
  let meta = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  if (kind === 'automation') {
    const action = String(meta.action || '');
    if (!ALLOWED_AUTOMATIONS.has(action)) throw new Error('Azione automazione non autorizzata.');
    meta = { action, enabled: meta.enabled !== false };
    if (action === 'open_radar') meta.query = cleanText(meta.query, 320);
  }
  if (kind === 'task') {
    const steps = Array.isArray(meta.steps) ? meta.steps.slice(0, 40) : [];
    meta = {
      steps: steps.map((step, index) => ({
        id: cleanText(step?.id || String(index + 1), 48),
        title: cleanText(step?.title, 180),
        done: step?.done === true,
        note: cleanText(step?.note, 500)
      })).filter(step => step.title),
      provider: cleanText(meta.provider || 'template', 80),
      state: ['planned', 'in-progress', 'completed', 'paused'].includes(String(meta.state || 'planned')) ? String(meta.state || 'planned') : 'planned',
      dueAt: cleanText(meta.dueAt || '', 40),
      priority: ['low', 'normal', 'high'].includes(String(meta.priority || 'normal')) ? String(meta.priority || 'normal') : 'normal'
    };
  }
  const encoded = JSON.stringify(meta);
  if (encoded.length > 12_000) throw new Error('Metadati troppo grandi.');
  return encoded;
}
function mapRow(row) {
  let meta = {};
  try { meta = JSON.parse(row.meta_json || '{}'); } catch { meta = {}; }
  return {
    id: row.item_id,
    kind: row.kind,
    title: row.title,
    content: row.content,
    meta,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}
function dbMissing() {
  return json({ ok: false, code: 'D1_NOT_CONFIGURED', error: 'Archivio PRIME non collegato. Crea un database Cloudflare D1, assegnalo al binding AETHER_DB e applica migrations/0002_prime_workspace.sql.' }, 503);
}
async function ownerContext(request, env) {
  if (!isSameOriginRequest(request)) return { response: json({ ok: false, error: 'Origine non consentita.' }, 403) };
  const owner = await verifyPrimeSession(bearer(request), env);
  if (!owner) return { response: json({ ok: false, authorized: false, error: 'Accesso PRIME negato: sessione proprietario non valida.' }, 401) };
  if (!env.AETHER_DB) return { response: dbMissing() };
  return { owner };
}

export async function onRequestGet({ request, env }) {
  const context = await ownerContext(request, env);
  if (context.response) return context.response;
  const url = new URL(request.url);
  const kind = String(url.searchParams.get('kind') || 'all');
  const query = cleanText(url.searchParams.get('q') || '', 180).toLocaleLowerCase('it-IT');
  if (kind !== 'all' && !ALLOWED_KINDS.has(kind)) return json({ ok: false, error: 'Categoria archivio non valida.' }, 400);
  try {
    const statement = kind === 'all'
      ? env.AETHER_DB.prepare('SELECT item_id,kind,title,content,meta_json,created_at,updated_at FROM prime_owner_workspace WHERE owner_id = ? ORDER BY updated_at DESC LIMIT 200').bind(context.owner.sub)
      : env.AETHER_DB.prepare('SELECT item_id,kind,title,content,meta_json,created_at,updated_at FROM prime_owner_workspace WHERE owner_id = ? AND kind = ? ORDER BY updated_at DESC LIMIT 200').bind(context.owner.sub, kind);
    const result = await statement.all();
    let items = (result.results || []).map(mapRow);
    if (query) items = items.filter(item => (item.title + '\\n' + (item.kind === 'vault' ? '' : item.content)).toLocaleLowerCase('it-IT').includes(query));
    return json({ ok: true, owner: context.owner.sub, items, count: items.length, storage: 'CLOUDFLARE_D1' });
  } catch (error) {
    return json({ ok: false, error: 'Lettura archivio PRIME non riuscita: ' + String(error?.message || error).slice(0, 240) }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  const context = await ownerContext(request, env);
  if (context.response) return context.response;
  const length = Number(request.headers.get('Content-Length') || 0);
  if (length > MAX_BODY) return json({ ok: false, error: 'Richiesta troppo grande.' }, 413);
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return json({ ok: false, error: 'Richiesta troppo grande.' }, 413);
    const data = JSON.parse(raw || '{}');
    const action = String(data.action || 'upsert');
    const ownerId = context.owner.sub;
    if (action === 'delete') {
      const id = cleanText(data.id, 80);
      if (!id) return json({ ok: false, error: 'ID elemento mancante.' }, 400);
      await env.AETHER_DB.prepare('DELETE FROM prime_owner_workspace WHERE owner_id = ? AND item_id = ?').bind(ownerId, id).run();
      return json({ ok: true, deleted: id });
    }
    if (action === 'upsert') {
      const item = data.item || {};
      const kind = String(item.kind || '');
      if (!ALLOWED_KINDS.has(kind)) return json({ ok: false, error: 'Categoria elemento non valida.' }, 400);
      const id = cleanText(item.id || crypto.randomUUID(), 80);
      if (!/^[a-zA-Z0-9._:-]{8,80}$/.test(id)) return json({ ok: false, error: 'ID elemento non valido.' }, 400);
      const title = cleanText(item.title, 180);
      const content = cleanText(item.content, kind === 'vault' ? 160_000 : 100_000);
      if (!title) return json({ ok: false, error: 'Inserisci un titolo.' }, 400);
      if (kind !== 'vault' && !content) return json({ ok: false, error: 'Il contenuto è vuoto.' }, 400);
      if (kind === 'vault' && !content.startsWith('enc:v1:')) return json({ ok: false, error: 'FOG VAULT accetta soltanto contenuti cifrati dal browser.' }, 400);
      const meta = safeMeta(item.meta, kind);
      const now = new Date().toISOString();
      await env.AETHER_DB.prepare(`INSERT INTO prime_owner_workspace (owner_id,item_id,kind,title,content,meta_json,created_at,updated_at)
        VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(owner_id,item_id) DO UPDATE SET
        kind=excluded.kind,title=excluded.title,content=excluded.content,meta_json=excluded.meta_json,updated_at=excluded.updated_at`)
        .bind(ownerId, id, kind, title, content, meta, now, now).run();
      return json({ ok: true, item: { id, kind, title, content, meta: JSON.parse(meta), createdAt: now, updatedAt: now } });
    }
    if (action === 'import') {
      if (!Array.isArray(data.items) || data.items.length > 100) return json({ ok: false, error: 'Backup non valido: massimo 100 elementi per importazione.' }, 400);
      const now = new Date().toISOString();
      const statements = [];
      for (const item of data.items) {
        const kind = String(item?.kind || '');
        if (!ALLOWED_KINDS.has(kind)) throw new Error('Backup contiene una categoria non consentita.');
        const id = cleanText(item.id || crypto.randomUUID(), 80);
        if (!/^[a-zA-Z0-9._:-]{8,80}$/.test(id)) throw new Error('Backup contiene un ID non valido.');
        const title = cleanText(item.title, 180);
        const content = cleanText(item.content, kind === 'vault' ? 160_000 : 100_000);
        if (!title || (kind === 'vault' && !content.startsWith('enc:v1:'))) throw new Error('Backup contiene un elemento non valido.');
        const meta = safeMeta(item.meta, kind);
        statements.push(env.AETHER_DB.prepare(`INSERT INTO prime_owner_workspace (owner_id,item_id,kind,title,content,meta_json,created_at,updated_at)
          VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(owner_id,item_id) DO UPDATE SET
          kind=excluded.kind,title=excluded.title,content=excluded.content,meta_json=excluded.meta_json,updated_at=excluded.updated_at`)
          .bind(ownerId, id, kind, title, content, meta, item.createdAt || now, now));
      }
      if (statements.length) await env.AETHER_DB.batch(statements);
      return json({ ok: true, imported: statements.length });
    }
    return json({ ok: false, error: 'Operazione workspace non riconosciuta.' }, 400);
  } catch (error) {
    return json({ ok: false, error: String(error?.message || error).slice(0, 360) }, 400);
  }
}
