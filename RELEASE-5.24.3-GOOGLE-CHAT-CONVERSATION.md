# JARVIS PRIME 5.24.3 — Conversazione Google Chat

## Cosa cambia

- Google Chat risponde ai messaggi in una chat 1:1 dedicata senza richiedere la parola «Jarvis» ad ogni turno.
- Negli spazi e nelle chat di gruppo risponde quando viene menzionato; può continuare un thread già avviato.
- L'endpoint usa il provider cloud selezionato in AETHER (OpenAI, Anthropic, Gemini, Groq, DeepSeek, Mistral, AI Horde o slot personalizzato).
- AETHER invia il profilo attivo al server solo dopo autenticazione del profilo proprietario; la chiave API viene cifrata con `GOOGLE_TOKEN_ENCRYPTION_KEY` prima di essere salvata in `GOOGLE_DB`.
- Non viene introdotta una nuova chiave AI/Groq o un nuovo Secret Cloudflare.
- I provider solo locali (WebGPU/Ollama) non sono raggiungibili dal bot Cloudflare: selezionando uno di questi, il profilo AI del bot viene disattivato.

## Unica migrazione aggiuntiva

Esegui una volta `migrations/0004_google_chat_ai_profile.sql` nel database D1 `aether-prime` collegato al binding `GOOGLE_DB`. Non modificare `AETHER_DB`/`aether-prime-prod` e non ripetere le migrazioni precedenti.

## Binding e Secrets

Mantieni:
- `AETHER_DB` → `aether-prime-prod`
- `GOOGLE_DB` → `aether-prime`
- i Secrets e le variabili già impostati, in particolare `GOOGLE_TOKEN_ENCRYPTION_KEY`, `FOGLABS_SESSION_SECRET`, `FOGLABS_OWNER_CODE`, `FOGLABS_OWNER_CLAIM_SECRET` e `GOOGLE_CHAT_WEBHOOK_URL`.

Non configurare `JARVIS_CHAT_AI_API_KEY`, `JARVIS_CHAT_AI_MODEL`, `JARVIS_CHAT_AI_BASE_URL` o una chiave Groq separata.

## Google Chat

Usa il tipo di app Chat non add-on e l'endpoint HTTP comune:
`https://jarvis-6c5.pages.dev/api/google-chat/events`

Il bot risponde in DM 1:1. Negli spazi di gruppo, abilita la partecipazione e menziona `@JARVIS`. Le app personali create con Gmail sono indicate da Google come non verificate; il profilo dell'autore può essere visibile agli altri membri quando abiliti la partecipazione a spazi e gruppi. Se usi solo un DM personale, non è necessario aggiungerlo a uno spazio scolastico/aziendale.

## Attivazione provider AI

1. Accedi ad AETHER con il profilo proprietario.
2. Apri CONNESSIONE AI.
3. Seleziona uno slot cloud già configurato e premi SALVA PROVIDER (o TEST CONNESSIONE).
4. AETHER sincronizza il provider nel database Google, cifrando la chiave API.
5. Installa/avvia JARVIS in una chat 1:1 Google Chat e invia un messaggio di prova.

Il provider locale WebGPU o Ollama non può essere richiamato da Cloudflare; per il bot serve uno slot cloud già esistente in AETHER.
