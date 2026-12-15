# Attivazione Google Chat — JARVIS 5.24.3

## Cloudflare

Mantieni i binding già impostati:
- `AETHER_DB` → `aether-prime-prod`
- `GOOGLE_DB` → `aether-prime`

Mantieni i Secrets già presenti: `FOGLABS_OWNER_CLAIM_SECRET`, `FOGLABS_OWNER_CODE`, `FOGLABS_SESSION_SECRET`, `GOOGLE_CHAT_WEBHOOK_URL`, `GOOGLE_OAUTH_CLIENT_SECRET` e `GOOGLE_TOKEN_ENCRYPTION_KEY`. Mantieni anche le variabili OAuth già inserite. Non aggiungere chiavi Groq o `JARVIS_CHAT_AI_API_KEY`.

## Migrazione D1

Esegui una sola volta `migrations/0004_google_chat_ai_profile.sql` nel database `aether-prime` associato a `GOOGLE_DB`. Non eseguire questa migrazione su `aether-prime-prod`.

## Endpoint Google Chat

Nella configurazione Google Chat API imposta il tipo di app standard (non Workspace Add-on), abilita le funzionalità interattive e usa l'endpoint HTTP comune:

`https://jarvis-6c5.pages.dev/api/google-chat/events`

Per una chat personale 1:1, non è necessario consentire l'aggiunta a spazi di gruppo. Se abiliti spazi e gruppi, Google avvisa che l'email dell'autore dell'app personale può essere visibile agli altri partecipanti. Le app personali con Gmail possono essere aggiunte a DM e spazi; Google le contrassegna come non verificate.

## Collegare il provider AI già usato da AETHER

1. Accedi al sito con il profilo proprietario.
2. Apri **CONNESSIONE AI**.
3. Seleziona uno slot cloud già configurato (OpenAI, Anthropic, Gemini, Groq, DeepSeek, Mistral, AI Horde o uno slot personalizzato).
4. Premi **SALVA PROVIDER**.
5. AETHER invia il profilo attivo all'endpoint dedicato; la chiave viene cifrata con `GOOGLE_TOKEN_ENCRYPTION_KEY` e salvata in `GOOGLE_DB`.

I modelli che girano soltanto sul PC, WebGPU o Ollama locale non possono essere raggiunti dal server Cloudflare. Per rispondere da Google Chat serve uno slot cloud già esistente in AETHER. Non viene richiesta una nuova API key o un nuovo provider.

## Comportamento

- In una chat 1:1 dedicata con JARVIS, il bot risponde a ogni messaggio, senza dover ripetere la parola “Jarvis”.
- In spazi o chat di gruppo, risponde quando viene menzionato con `@JARVIS`; continua anche un thread già avviato.
- Risponde direttamente nello stesso DM o thread.

## Verifica

Dopo aver aggiornato il repository `main` e atteso il deploy Cloudflare, invia un DM a JARVIS. Se ricevi l'errore relativo alla tabella `google_chat_ai_profile`, esegui la migrazione 0004 sul database `aether-prime` e riprova.
