import { json } from '../_shared.js';

function sameOrigin(request) {
  const origin = request.headers.get('Origin');
  if (!origin) return false;
  try { return new URL(origin).origin === new URL(request.url).origin; } catch { return false; }
}

export async function onRequestGet({ env }) {
  return json({ ok: true, cloudflareWorkersAIAvailable: typeof env?.AI?.run === 'function' });
}

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: 'Richiesta non consentita da un’origine esterna.' }, 403);
  try {
    const form = await request.formData();
    const provider = String(form.get('provider') || '').toLowerCase();
    const apiKey = String(form.get('api_key') || '').trim();
    const audio = form.get('audio');
    if (!['openai', 'groq', 'gemini', 'cloudflare'].includes(provider)) return json({ error: 'Provider di trascrizione non valido.' }, 400);
    if (provider !== 'cloudflare' && !apiKey) return json({ error: 'Chiave API non presente nella sessione. Apri CONNESSIONE AI e salva il provider.' }, 400);
    if (!audio || typeof audio.arrayBuffer !== 'function' || !Number.isFinite(audio.size) || audio.size < 1000) return json({ error: 'Registrazione audio vuota o non valida. Tieni premuto il pulsante mentre parli.' }, 400);
    if (audio.size > 24 * 1024 * 1024) return json({ error: 'Registrazione troppo grande. Prova con un messaggio più breve.' }, 413);
    const mime = String(audio.type || 'audio/webm').toLowerCase().split(';')[0];
    if (!/^audio\/(webm|mp4|mpeg|wav|ogg|x-wav|m4a|aac|mp3|flac)/.test(mime)) return json({ error: `Formato audio non supportato: ${mime}` }, 415);

    if (provider === 'cloudflare') {
      if (typeof env?.AI?.run !== 'function') return json({ error: 'Workers AI non è collegato. In Cloudflare Pages aggiungi il binding Workers AI con nome AI e ridistribuisci il sito.' }, 503);
      try {
        const bytes = new Uint8Array(await audio.arrayBuffer());
        let binary = '';
        for (let offset = 0; offset < bytes.length; offset += 0x8000) binary += String.fromCharCode(...bytes.subarray(offset, Math.min(offset + 0x8000, bytes.length)));
        const audioBase64 = btoa(binary);
        const result = await env.AI.run('@cf/openai/whisper-large-v3-turbo', {
          audio: audioBase64, task: 'transcribe', language: 'it', vad_filter: true,
          initial_prompt: 'Trascrizione in italiano. Parole frequenti: Jarvis, FogLabs, FOG LAB, Aether.'
        });
        const text = String(result?.text || result?.transcription_info?.text || '').trim().slice(0, 8000);
        if (!text) return json({ error: 'Whisper non ha riconosciuto parole. Riprova parlando più vicino al microfono.' }, 422);
        return json({ ok: true, text, provider: 'cloudflare' });
      } catch (error) {
        return json({ error: `Trascrizione Cloudflare non riuscita: ${String(error?.message || error).slice(0, 300)}` }, 502);
      }
    }

    if (provider === 'gemini') {
      const bytes = new Uint8Array(await audio.arrayBuffer());
      let binary = '';
      for (let offset = 0; offset < bytes.length; offset += 0x8000) binary += String.fromCharCode(...bytes.subarray(offset, Math.min(offset + 0x8000, bytes.length)));
      const audioBase64 = btoa(binary);
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 65000);
      let response;
      try {
        response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent', {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
          body: JSON.stringify({ contents: [{ role: 'user', parts: [
            { text: 'Trascrivi integralmente e fedelmente l’audio allegato in italiano. Restituisci soltanto le parole pronunciate, senza introduzioni, commenti, traduzioni o supposizioni. Mantieni nomi propri e numeri quando udibili.' },
            { inlineData: { mimeType: mime, data: audioBase64 } },
          ] }], generationConfig: { temperature: 0, maxOutputTokens: 1200 } }), signal: controller.signal,
        });
      } catch (error) {
        if (error?.name === 'AbortError') return json({ error: 'Gemini non ha completato la trascrizione entro 65 secondi.' }, 504);
        return json({ error: `Gemini non raggiungibile: ${String(error?.message || error).slice(0, 180)}` }, 502);
      } finally { clearTimeout(timer); }
      if (!response.ok) {
        const raw = await response.text().catch(() => '');
        let message = `Gemini STT HTTP ${response.status}`;
        try { message = JSON.parse(raw)?.error?.message || message; } catch {}
        return json({ error: String(message).slice(0, 420) }, 502);
      }
      const result = await response.json();
      const text = (result?.candidates?.[0]?.content?.parts || []).map((part) => part.text || '').join('').trim().slice(0, 8000);
      if (!text) return json({ error: 'Gemini non ha riconosciuto parole. Riprova parlando più vicino al microfono.' }, 422);
      return json({ ok: true, text, provider: 'gemini' });
    }

    const upload = new FormData();
    upload.append('file', new Blob([await audio.arrayBuffer()], { type: mime }), audio.name || (mime.includes('mp4') ? 'aether-voice.m4a' : 'aether-voice.webm'));
    upload.append('model', provider === 'groq' ? 'whisper-large-v3-turbo' : 'whisper-1');
    upload.append('language', 'it');
    upload.append('response_format', 'json');
    const endpoint = provider === 'groq'
      ? 'https://api.groq.com/openai/v1/audio/transcriptions'
      : 'https://api.openai.com/v1/audio/transcriptions';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 60_000);
    let response;
    try {
      response = await fetch(endpoint, { method: 'POST', headers: { Authorization: `Bearer ${apiKey}` }, body: upload, signal: controller.signal });
    } catch (error) {
      if (error?.name === 'AbortError') return json({ error: 'Il servizio di trascrizione non ha risposto entro 60 secondi.' }, 504);
      return json({ error: `Trascrizione non raggiungibile: ${String(error?.message || error).slice(0, 220)}` }, 502);
    } finally { clearTimeout(timer); }
    if (!response.ok) {
      const raw = await response.text().catch(() => '');
      let message = `Servizio di trascrizione HTTP ${response.status}`;
      try { message = JSON.parse(raw)?.error?.message || message; } catch {}
      return json({ error: String(message).slice(0, 420) }, 502);
    }
    const result = await response.json();
    const text = String(result?.text || '').trim().slice(0, 8000);
    if (!text) return json({ error: 'Non ho riconosciuto parole nella registrazione. Riprova parlando più vicino al microfono.' }, 422);
    return json({ ok: true, text, provider });
  } catch (error) {
    return json({ error: String(error?.message || error).slice(0, 500) }, 400);
  }
}
