import { json, cleanMemory, userId } from './_shared.js';
export async function onRequestGet(context) {
  if (!context.env.AETHER_DB) return json({ error: 'Database D1 non collegato.' }, 503);
  try {
    let id;
    try { id = userId(context); } catch { return json({ error: 'Per la memoria condivisa configura Cloudflare Access; puoi continuare con la memoria locale del browser.' }, 401); }
    const row = await context.env.AETHER_DB.prepare('SELECT chat_history, dev_history, updated_at FROM aether_memory WHERE user_id = ?').bind(id).first();
    const parse = value => { try { const result = JSON.parse(value || '[]'); return Array.isArray(result) ? result : []; } catch { return []; } };
    return json({ ok: true, chatHistory: row ? cleanMemory(parse(row.chat_history), 80) : [], devHistory: row ? cleanMemory(parse(row.dev_history), 24) : [], updatedAt: row?.updated_at || null, storage: 'CLOUDFLARE_D1' });
  } catch (error) {
    return json({ error: error?.message || 'Impossibile leggere la memoria.' }, 500);
  }
}
export async function onRequestPost(context) {
  if (!context.env.AETHER_DB) return json({ error: 'Database D1 non collegato.' }, 503);
  try {
    let id;
    try { id = userId(context); } catch { return json({ error: 'Per la memoria condivisa configura Cloudflare Access; puoi continuare con la memoria locale del browser.' }, 401); }
    const raw = await context.request.text();
    if (raw.length > 3 * 1024 * 1024) return json({ error: 'Memoria oltre il limite massimo di 3 MB.' }, 413);
    const data = JSON.parse(raw);
    const chat = cleanMemory(data.chatHistory, 80);
    const dev = cleanMemory(data.devHistory, 24);
    const now = new Date().toISOString();
    await context.env.AETHER_DB.prepare(
      'INSERT INTO aether_memory (user_id, chat_history, dev_history, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET chat_history = excluded.chat_history, dev_history = excluded.dev_history, updated_at = excluded.updated_at'
    ).bind(id, JSON.stringify(chat), JSON.stringify(dev), now).run();
    return json({ ok: true, chatCount: chat.length, devCount: dev.length, updatedAt: now, storage: 'CLOUDFLARE_D1' });
  } catch (error) {
    return json({ error: error?.message || 'Impossibile salvare la memoria.' }, 400);
  }
}
