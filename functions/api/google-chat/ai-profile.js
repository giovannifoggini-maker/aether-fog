import { json, isSameOriginRequest, verifyOwnerSession } from '../_shared.js';
import { encryptToken, decryptToken } from '../gmail/_oauth.js';

const ALLOWED = new Set(['openai', 'anthropic', 'gemini', 'groq', 'deepseek', 'mistral', 'aihorde', 'custom', ...Array.from({ length: 8 }, (_, i) => `custom_${i + 1}`)]);
const LOCAL = new Set(['local_qwen', 'ollama_local']);

function clean(value, max) { return String(value ?? '').replace(/\u0000/g, '').trim().slice(0, max); }
function validCustomBase(value) {
  let parsed;
  try { parsed = new URL(value); } catch { return false; }
  const host = parsed.hostname.toLowerCase();
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password || parsed.search || parsed.hash) return false;
  if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal') || /^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host) || /^172\.(1[6-9]|2\d|3[01])\./.test(host) || host === '::1') return false;
  return true;
}
async function ownerFromRequest(request, env) {
  const token = String(request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  return verifyOwnerSession(token, env);
}

export async function onRequestGet({ request, env }) {
  if (!isSameOriginRequest(request)) return json({ error: 'Origine non consentita.' }, 403);
  const owner = await ownerFromRequest(request, env);
  if (!owner) return json({ error: 'Profilo proprietario non autorizzato.' }, 401);
  if (!env.GOOGLE_DB) return json({ error: 'Database GOOGLE_DB non collegato.' }, 503);
  try {
    const row = await env.GOOGLE_DB.prepare('SELECT profile_enc, updated_at FROM google_chat_ai_profile WHERE owner_id = ?').bind(owner.sub).first();
    if (!row?.profile_enc) return json({ ok: true, configured: false });
    const profile = JSON.parse(await decryptToken(row.profile_enc, env));
    return json({ ok: true, configured: true, provider: clean(profile.provider, 40), model: clean(profile.model, 180), updatedAt: row.updated_at });
  } catch (error) {
    return json({ error: String(error?.message || error).includes('no such table') ? 'Esegui la migrazione 0004_google_chat_ai_profile.sql nel database GOOGLE_DB.' : 'Impossibile leggere il profilo AI del bot.' }, 503);
  }
}

export async function onRequestPost({ request, env }) {
  if (!isSameOriginRequest(request)) return json({ error: 'Origine non consentita.' }, 403);
  const owner = await ownerFromRequest(request, env);
  if (!owner) return json({ error: 'Profilo proprietario non autorizzato.' }, 401);
  if (!env.GOOGLE_DB) return json({ error: 'Database GOOGLE_DB non collegato.' }, 503);
  const length = Number(request.headers.get('Content-Length') || 0);
  if (length > 12000) return json({ error: 'Configurazione AI troppo grande.' }, 413);
  let data;
  try { data = await request.json(); } catch { return json({ error: 'JSON non valido.' }, 400); }
  const provider = clean(data?.provider, 40).toLowerCase();
  const model = clean(data?.model, 180);
  const apiKey = clean(data?.api_key, 600);
  const baseUrl = clean(data?.base_url, 500);
  const label = clean(data?.label, 100);
  const now = new Date().toISOString();

  // A local WebGPU/Ollama model cannot be reached by Cloudflare from Google Chat.
  // Remove the previous remote profile rather than silently using a stale provider.
  if (data?.disabled === true || LOCAL.has(provider) || !provider) {
    try {
      await env.GOOGLE_DB.prepare('DELETE FROM google_chat_ai_profile WHERE owner_id = ?').bind(owner.sub).run();
      return json({ ok: true, configured: false, disabled: true, message: 'Il provider selezionato è locale o non configurato: il bot Google Chat non può raggiungerlo.' });
    } catch (error) {
      return json({ error: String(error?.message || error).includes('no such table') ? 'Esegui la migrazione 0004_google_chat_ai_profile.sql nel database GOOGLE_DB.' : 'Impossibile aggiornare il profilo AI del bot.' }, 503);
    }
  }
  if (!ALLOWED.has(provider)) return json({ error: 'Provider AETHER non supportato per il bot Google Chat.' }, 400);
  if (!model || !apiKey) return json({ error: 'Lo slot AI selezionato deve avere Model ID e API key.' }, 400);
  if ((provider === 'custom' || /^custom_[1-8]$/.test(provider)) && !validCustomBase(baseUrl)) {
    return json({ error: 'La Base URL dello slot personalizzato deve essere un indirizzo HTTPS pubblico valido.' }, 400);
  }

  try {
    const profile = { provider, model, base_url: baseUrl, api_key: apiKey, label };
    const encrypted = await encryptToken(JSON.stringify(profile), env);
    await env.GOOGLE_DB.prepare(`INSERT INTO google_chat_ai_profile(owner_id, profile_enc, updated_at)
      VALUES(?,?,?) ON CONFLICT(owner_id) DO UPDATE SET profile_enc=excluded.profile_enc, updated_at=excluded.updated_at`)
      .bind(owner.sub, encrypted, now).run();
    return json({ ok: true, configured: true, provider, model, updatedAt: now });
  } catch (error) {
    const message = String(error?.message || error);
    return json({ error: message.includes('no such table') ? 'Esegui la migrazione 0004_google_chat_ai_profile.sql nel database GOOGLE_DB.' : message.includes('GOOGLE_TOKEN_ENCRYPTION_KEY') ? message : 'Impossibile salvare il profilo AI cifrato per Google Chat.' }, 503);
  }
}
