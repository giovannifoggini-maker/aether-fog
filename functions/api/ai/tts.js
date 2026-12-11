import { json } from '../_shared.js';

const ALLOWED_VOICES = /^[A-Za-z0-9._:-]{1,160}$/;
const MASCULINE_PREBUILT = new Set(['Achird','Algenib','Algieba','Alnilam','Charon','Enceladus','Fenrir','Iapetus','Orus','Puck','Rasalgethi','Sadachbia','Sadaltager','Schedar','Umbriel','Zubenelgenubi']);
function sameOrigin(request) {
  const origin = request.headers.get('Origin');
  if (!origin) return false;
  try { return new URL(origin).origin === new URL(request.url).origin; } catch { return false; }
}
async function readProviderError(response) {
  const raw = await response.text().catch(() => '');
  try { return String(JSON.parse(raw)?.error?.message || `Google TTS HTTP ${response.status}`).slice(0, 420); }
  catch { return `Google TTS HTTP ${response.status}: ${raw.slice(0, 220)}`; }
}
export async function onRequestPost({ request }) {
  if (!sameOrigin(request)) return json({ error: 'Richiesta non consentita da un’origine esterna.' }, 403);
  if (Number(request.headers.get('Content-Length') || 0) > 16000) return json({ error: 'Richiesta TTS troppo grande.' }, 413);
  try {
    const data = await request.json();
    const apiKey = String(data.api_key || '').trim().slice(0, 600);
    const text = String(data.text || '').trim();
    const voice = String(data.voice || '').trim();
    if (!apiKey) return json({ error: 'Configura lo slot Google Gemini con una API key in questo browser.' }, 400);
    if (!text || text.length > 3000) return json({ error: 'Il testo vocale deve contenere da 1 a 3000 caratteri.' }, 400);
    if (!ALLOWED_VOICES.test(voice)) return json({ error: 'Identificativo voce non valido.' }, 400);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 65000);
    let response;
    try {
      response = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({
          model: 'gemini-3.8-flash-lite-tts',
          input: [{ type: 'user_input', content: [{ type: 'text', text, annotations: [{ type: 'speech_metadata', style: MASCULINE_PREBUILT.has(voice) ? 'Italian. Natural mature masculine voice, warm low resonance, calm confident professional assistant, smooth conversational pacing, clear diction, and short pauses at punctuation. Read the supplied text verbatim without adding or omitting words.' : 'Italian. Natural, calm and precise conversational delivery, smooth pacing, clear diction, and short pauses at punctuation. Read the supplied text verbatim without adding or omitting words.' }] }] }],
          response_format: { type: 'audio' },
          generation_config: { speech_config: [{ voice }] },
        }),
        signal: controller.signal,
      });
    } catch (error) {
      if (error?.name === 'AbortError') return json({ error: 'Gemini TTS non ha risposto entro 65 secondi.' }, 504);
      throw error;
    } finally { clearTimeout(timer); }
    if (!response.ok) return json({ error: await readProviderError(response) }, 502);
    const result = await response.json();
    const audio = (result?.steps || []).filter((step) => step.type === 'model_output').flatMap((step) => step.content || []).filter((part) => part.type === 'audio' && typeof part.data === 'string').at(-1);
    if (!audio?.data) return json({ error: 'Gemini non ha restituito un blocco audio.' }, 502);
    const raw = atob(audio.data);
    if (raw.length < 44 || raw.length > 18 * 1024 * 1024 || raw.slice(0, 4) !== 'RIFF') return json({ error: 'Gemini ha restituito un WAV vuoto, troppo grande o non valido.' }, 502);
    const bytes = new Uint8Array(raw.length);
    for (let index = 0; index < raw.length; index += 1) bytes[index] = raw.charCodeAt(index);
    return new Response(bytes, { status: 200, headers: {
      'Content-Type': 'audio/wav', 'Content-Length': String(bytes.length),
      'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
      'Content-Disposition': 'inline; filename="aether-voice.wav"',
    }});
  } catch (error) {
    return json({ error: String(error?.message || error).slice(0, 500) }, 502);
  }
}
