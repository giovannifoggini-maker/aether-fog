# Release 5.25.4 — JARVIS 5.2 · ElevenLabs (nuovo Voice ID)

- Aggiunta la voce cloud personale JARVIS 5.2 tramite ElevenLabs.
- Usato il Voice ID fornito dall'utente come identificativo predefinito sul backend.
- Aggiunto il motore TTS MP3 tramite la Pages Function `/api/ai/elevenlabs`.
- La chiave ElevenLabs resta in `ELEVENLABS_API_KEY`, secret lato server, e non viene inserita negli asset pubblici.
- Limitato l'endpoint al profilo proprietario con sessione HMAC valida e richieste same-origin.
- Integrata la voce nel selettore già esistente; il default passa a JARVIS 5.2 al primo aggiornamento del profilo proprietario, senza sovrascrivere una scelta vocale manuale successiva.
- Mantenuti browser, Windows SAPI e Gemini TTS; se ElevenLabs è assente o non disponibile si usa temporaneamente la voce locale del dispositivo.
- Non sono state aggiunte dipendenze, migrazioni D1 o modifiche al riconoscimento del microfono.

Nota: la verifica automatica copre il contratto della funzione e l'integrazione frontend; l'audio live richiede che il proprietario configuri un Secret API key valido su Cloudflare Pages.

- Aggiornato il Voice ID predefinito al nuovo campione approvato.
- Allineati i parametri iniziali di sintesi: stability 0.50, similarity 0.75, style 0.00.
