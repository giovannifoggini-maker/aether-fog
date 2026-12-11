import { json } from '../_shared.js';

function sameOrigin(request) {
  const origin = request.headers.get('Origin');
  if (!origin) return false;
  try { return new URL(origin).origin === new URL(request.url).origin; } catch { return false; }
}
const PREBUILT = [["Zephyr", "Bright"], ["Puck", "Upbeat"], ["Charon", "Informative"], ["Kore", "Firm"], ["Fenrir", "Excitable"], ["Leda", "Youthful"], ["Orus", "Firm"], ["Aoede", "Breezy"], ["Callirrhoe", "Easy-going"], ["Autonoe", "Bright"], ["Enceladus", "Breathy"], ["Iapetus", "Clear"], ["Umbriel", "Easy-going"], ["Algieba", "Smooth"], ["Despina", "Smooth"], ["Erinome", "Clear"], ["Algenib", "Gravelly"], ["Rasalgethi", "Informative"], ["Laomedeia", "Upbeat"], ["Achernar", "Soft"], ["Alnilam", "Firm"], ["Schedar", "Even"], ["Gacrux", "Mature"], ["Pulcherrima", "Forward"], ["Achird", "Friendly"], ["Zubenelgenubi", "Casual"], ["Vindemiatrix", "Gentle"], ["Sadachbia", "Lively"], ["Sadaltager", "Knowledgeable"], ["Sulafat", "Warm"]];
async function readVoices(apiKey, query) {
  const url = new URL('https://generativelanguage.googleapis.com/v1beta/voices');
  for (const [key, value] of Object.entries(query)) url.searchParams.set(key, value);
  const response = await fetch(url, { headers: { 'x-goog-api-key': apiKey }, signal: AbortSignal.timeout(18000) });
  if (!response.ok) {
    const raw = await response.text().catch(() => '');
    let message = `Google voices HTTP ${response.status}`;
    try { message = JSON.parse(raw)?.error?.message || message; } catch {}
    throw new Error(String(message).slice(0, 360));
  }
  return response.json();
}
function fallbackVoices() {
  return PREBUILT.map(([id, description]) => ({ id, display_name: id, language_code: 'multi', gender: '', pitch: '', description, source: 'prebuilt' }));
}
export async function onRequestPost({ request }) {
  if (!sameOrigin(request)) return json({ error: 'Richiesta non consentita da un’origine esterna.' }, 403);
  try {
    const data = await request.json();
    const apiKey = String(data.api_key || '').trim().slice(0, 600);
    if (!apiKey) return json({ error: 'Configura prima lo slot Google Gemini con una API key in questo browser.' }, 400);
    let result;
    try {
      result = await readVoices(apiKey, { language_code: 'it-IT', gender: 'male', pitch: 'low', context: 'Conversational', type: 'prebuilt', page_size: '100' });
    } catch {
      try { result = await readVoices(apiKey, { language_code: 'it-IT', type: 'prebuilt', page_size: '100' }); }
      catch { return json({ ok: true, voices: fallbackVoices(), source: 'prebuilt-fallback', model: 'gemini-3.8-flash-lite-tts' }); }
    }
    const voices = Array.isArray(result?.voices) ? result.voices : [];
    const clean = voices.map((voice) => ({
      id: String(voice.id || voice.name || '').replace(/^voices\//, '').slice(0, 160),
      display_name: String(voice.display_name || voice.name || voice.id || '').slice(0, 120),
      language_code: String(voice.language_code || 'it-IT').slice(0, 20),
      gender: String(voice.gender || '').slice(0, 20),
      pitch: String(voice.pitch || '').slice(0, 20),
      description: String(voice.description || '').slice(0, 180),
      source: 'extended',
    })).filter((voice) => voice.id && /^it(?:-|$)/i.test(voice.language_code));
    return json({ ok: true, voices: clean.length ? clean : fallbackVoices(), source: clean.length ? 'extended' : 'prebuilt-fallback', model: 'gemini-3.8-flash-lite-tts' });
  } catch (error) {
    return json({ error: String(error?.message || error).slice(0, 500) }, 502);
  }
}
