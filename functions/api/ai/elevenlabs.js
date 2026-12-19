import { json, isSameOriginRequest, verifyOwnerSession } from '../_shared.js';

const DEFAULT_VOICE_ID = 'BwYPpCJInptx3FCkO4dI';
const MAX_TEXT_LENGTH = 3000;
const MAX_AUDIO_BYTES = 18 * 1024 * 1024;

function bearer(request) {
  return String(request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
}

async function requireOwner(request, env) {
  if (!isSameOriginRequest(request)) return null;
  return verifyOwnerSession(bearer(request), env);
}

export async function onRequestGet({ request, env }) {
  const owner = await requireOwner(request, env);
  if (!owner) return json({ ok: false, error: 'La voce personale ElevenLabs richiede il profilo proprietario verificato.' }, 401);
  const apiKey = String(env.ELEVENLABS_API_KEY || '').trim();
  const voiceId = String(env.ELEVENLABS_VOICE_ID || DEFAULT_VOICE_ID).trim();
  const validVoiceId = /^[A-Za-z0-9]{10,64}$/.test(voiceId);
  return json({
    ok: true,
    available: Boolean(apiKey && validVoiceId),
    voice: 'JARVIS 5.2',
    provider: 'ElevenLabs',
    model: 'eleven_multilingual_v2'
  });
}

export async function onRequestPost({ request, env }) {
  const owner = await requireOwner(request, env);
  if (!owner) return json({ error: 'La voce personale ElevenLabs richiede il profilo proprietario verificato.' }, 401);
  const length = Number(request.headers.get('Content-Length') || 0);
  if (length > 16000) return json({ error: 'Richiesta vocale troppo grande.' }, 413);

  const apiKey = String(env.ELEVENLABS_API_KEY || '').trim();
  if (!apiKey) return json({ error: 'Manca il Secret ELEVENLABS_API_KEY nelle impostazioni di Cloudflare Pages.' }, 503);

  try {
    const data = await request.json();
    const text = String(data.text || '').trim();
    if (!text || text.length > MAX_TEXT_LENGTH) {
      return json({ error: `Il testo vocale deve contenere da 1 a ${MAX_TEXT_LENGTH} caratteri.` }, 400);
    }

    const voiceId = String(env.ELEVENLABS_VOICE_ID || DEFAULT_VOICE_ID).trim();
    if (!/^[A-Za-z0-9]{10,64}$/.test(voiceId)) return json({ error: 'ELEVENLABS_VOICE_ID non è valido.' }, 503);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 55000);
    let response;
    try {
      response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`, {
        method: 'POST',
        headers: {
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
          'Accept': 'audio/mpeg'
        },
        body: JSON.stringify({
          text,
          model_id: 'eleven_multilingual_v2',
          voice_settings: {
            stability: 0.58,
            similarity_boost: 0.84,
            style: 0.12,
            use_speaker_boost: true
          }
        }),
        signal: controller.signal
      });
    } catch (error) {
      if (error?.name === 'AbortError') return json({ error: 'ElevenLabs non ha completato la generazione entro 55 secondi.' }, 504);
      throw error;
    } finally {
      clearTimeout(timer);
    }

    if (!response.ok) {
      const raw = await response.text().catch(() => '');
      let message = `ElevenLabs HTTP ${response.status}`;
      try {
        const parsed = JSON.parse(raw);
        message = String(parsed?.detail?.message || parsed?.detail?.status || parsed?.error || message);
      } catch {
        if (raw) message += `: ${raw.slice(0, 180)}`;
      }
      if (response.status === 401 || response.status === 403) message = 'ElevenLabs ha rifiutato la chiave API. Controlla il Secret ELEVENLABS_API_KEY.';
      else if (response.status === 429) message = 'Limite o credito ElevenLabs raggiunto. Controlla il piano e l’utilizzo del tuo account.';
      return json({ error: message.slice(0, 420) }, response.status === 429 ? 429 : 502);
    }

    const audio = await response.arrayBuffer();
    if (audio.byteLength < 256 || audio.byteLength > MAX_AUDIO_BYTES) {
      return json({ error: 'ElevenLabs ha restituito un audio vuoto o troppo grande.' }, 502);
    }

    return new Response(audio, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': String(audio.byteLength),
        'Cache-Control': 'no-store, max-age=0',
        'X-Content-Type-Options': 'nosniff',
        'Content-Disposition': 'inline; filename="jarvis-voice-5-2.mp3"'
      }
    });
  } catch (error) {
    return json({ error: String(error?.message || error).slice(0, 420) }, 502);
  }
}
