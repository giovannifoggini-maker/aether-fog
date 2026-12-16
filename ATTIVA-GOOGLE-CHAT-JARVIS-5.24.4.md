# Attivazione Google Chat — JARVIS 5.24.4

Questa versione supporta sia gli eventi Google Workspace Add-on sia il formato legacy delle app Chat non-add-on. Nel caso della configurazione che invia richieste con User-Agent `Google-gsuiteaddons`, lascia il tipo Add-on attivo.

## Impostazioni Google Cloud

- Connection: HTTP endpoint URL.
- Endpoint: `https://jarvis-6c5.pages.dev/api/google-chat/events`
- Authentication audience: HTTP endpoint URL.
- Mantieni il service account email specifico mostrato nella schermata Connection settings.

## Cloudflare

Mantieni i binding:
- `AETHER_DB` → `aether-prime-prod`
- `GOOGLE_DB` → `aether-prime`

Mantieni i Secrets già presenti. Non aggiungere chiavi Groq o `JARVIS_CHAT_AI_API_KEY` e non ripetere le migrazioni D1.

La chat 1:1 risponde a ogni messaggio. Negli spazi di gruppo, menziona `@JARVIS`.

Per usare l'AI, accedi ad AETHER come proprietario, scegli uno slot AI cloud e premi **SALVA PROVIDER** in **CONNESSIONE AI**. Il provider viene salvato cifrato in `GOOGLE_DB` usando `GOOGLE_TOKEN_ENCRYPTION_KEY`. I modelli disponibili solo sul PC (Ollama/WebGPU) non sono raggiungibili dal server Cloudflare.

## Pubblicazione

Pubblica il contenuto dello ZIP su GitHub `main`; mantieni `functions/` nella root e `public/` come output directory. Dopo il deploy, invia un DM a JARVIS. Non occorrono nuove migrazioni per la 5.24.4.
