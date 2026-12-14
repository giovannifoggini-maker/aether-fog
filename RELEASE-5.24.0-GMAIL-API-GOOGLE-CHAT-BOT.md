# JARVIS PRIME 5.24.0 — Gmail API OAuth + Google Chat Bot

Questa release aggiunge le integrazioni server-side reali senza rimuovere i webhook già presenti.

## Gmail API

- OAuth 2.0 Web Server flow con `access_type=offline`, `state` firmato e callback HTTPS.
- Scope richiesti: `gmail.readonly`, `gmail.compose`, `gmail.send`.
- Refresh token cifrato AES-GCM prima del salvataggio in D1.
- API: `POST /api/gmail/oauth/start`, `GET /api/gmail/oauth/callback`, `GET /api/gmail/oauth/status`, `GET /api/gmail/messages`, `POST /api/gmail/drafts`, `POST /api/gmail/send-api`.
- Interfaccia: collega account, leggi gli ultimi messaggi, salva bozze Gmail e invia con conferma esplicita.
- Il vecchio webhook Apps Script resta disponibile come metodo separato/fallback.

## Google Chat Bot

- Endpoint eventi: `POST /api/google-chat/events`.
- Verifica il bearer ID token Google tramite tokeninfo; controlla issuer, audience endpoint, scadenza e service account.
- Gestisce `ADDED_TO_SPACE`, `REMOVED_FROM_SPACE` e `MESSAGE`.
- Risponde quando il testo contiene “Jarvis”; continua le risposte nello stesso thread quando la conversazione è stata avviata con JARVIS.
- Mantiene gli ultimi turni per thread in D1.
- Il bot risponde sincronicamente all'evento Google Chat, quindi non usa il webhook in ingresso per leggere i messaggi.
- Per generare risposte serve una chiave AI server-side: `JARVIS_CHAT_AI_API_KEY` (oppure `GROQ_API_KEY`). Modello predefinito `llama-3.3-70b-versatile`; endpoint predefinito Groq OpenAI-compatible. `JARVIS_CHAT_AI_MODEL` e `JARVIS_CHAT_AI_BASE_URL` sono opzionali.
- `GOOGLE_CHAT_WEBHOOK_URL` resta per l'invio in uscita di report/messaggi già esistente.

## D1

Architettura D1 a due database:
- Lasciare il binding Pages `AETHER_DB` collegato al database principale `aether-prime-prod` (memoria e workspace già esistenti).
- Aggiungere un secondo binding Pages chiamato `GOOGLE_DB` collegato al database dedicato `aether-prime`.
- Applicare SOLO `migrations/0003_google_integrations.sql` al database `aether-prime`.
- Non spostare `AETHER_DB`, non cancellare database e non applicare `0001`/`0002` al database Google.

Gmail OAuth e cronologia thread Google Chat leggono e scrivono tramite `GOOGLE_DB`; le funzioni generali continuano a usare `AETHER_DB`.

La migrazione crea:
- `google_oauth_tokens`: refresh token cifrato, email e scope.
- `google_chat_threads`: cronologia limitata per conversazione/thread.

## Secrets Cloudflare

Impostare in Production (e anche Preview se si prova lì):

| Secret / variabile | Valore |
|---|---|
| `FOGLABS_OWNER_CODE` | `Fog user 2024 05` |
| `FOGLABS_SESSION_SECRET` | mantenere quello già creato, almeno 32 caratteri |
| `FOGLABS_OWNER_CLAIM_SECRET` | chiave casuale privata, almeno 32 caratteri |
| `GOOGLE_OAUTH_CLIENT_ID` | Client ID OAuth Web di Google |
| `GOOGLE_OAUTH_CLIENT_SECRET` | Client Secret OAuth Web di Google |
| `GOOGLE_OAUTH_REDIRECT_URI` | `https://jarvis-6c5.pages.dev/api/gmail/oauth/callback` |
| `GOOGLE_TOKEN_ENCRYPTION_KEY` | segreto casuale nuovo, almeno 32 caratteri |
| `GOOGLE_CHAT_EVENTS_URL` | `https://jarvis-6c5.pages.dev/api/google-chat/events` |
| `JARVIS_CHAT_AI_API_KEY` | chiave API del provider AI scelta per il bot |
| `JARVIS_CHAT_AI_MODEL` | modello disponibile per la chiave; opzionale |
| `JARVIS_CHAT_AI_BASE_URL` | base URL OpenAI-compatible; opzionale |
| `GOOGLE_CHAT_SERVICE_ACCOUNT_EMAIL` | `chat@system.gserviceaccount.com` per app Chat HTTP endpoint standard; opzionale |

Non inserire segreti nel repository, nell'HTML, negli screenshot o in messaggi pubblici.

## Configurazione Google OAuth

1. Google Cloud → Google Auth Platform → Client → crea o modifica un client di tipo **Applicazione web**.
2. Origini JavaScript autorizzate: `https://jarvis-6c5.pages.dev`.
3. URI di reindirizzamento autorizzati: `https://jarvis-6c5.pages.dev/api/gmail/oauth/callback`.
4. Copiare Client ID e Client Secret nei due Secrets Cloudflare indicati.
5. In Audience, mantenere Test e aggiungere il proprio account tra gli utenti di test.
6. In Data Access, assicurarsi che Gmail API sia abilitata. Gli scope vengono richiesti durante il collegamento da AETHER.

## Configurazione Google Chat

1. Abilitare Google Chat API nello stesso progetto Cloud.
2. Aprire Google Chat API → Configuration.
3. Attivare le funzioni interattive e selezionare **HTTP endpoint URL** come connessione.
4. Endpoint: `https://jarvis-6c5.pages.dev/api/google-chat/events`.
5. Authentication audience: **HTTP endpoint URL** (deve coincidere con l'endpoint configurato).
6. Attivare gli eventi `MESSAGE`, `ADDED_TO_SPACE` e `REMOVED_FROM_SPACE`.
7. Salvare la configurazione e aggiungere JARVIS allo spazio Google Chat.
8. Se il progetto mostra un service account specifico per l'app Chat, copiarne l'email in `GOOGLE_CHAT_SERVICE_ACCOUNT_EMAIL`; per l'app Chat HTTP standard non add-on il valore predefinito è `chat@system.gserviceaccount.com`.

## Procedura dopo il deploy

1. Applicare la migrazione D1.
2. Impostare i Secrets Cloudflare.
3. Deploy su `main` e attendere che Pages completi la pubblicazione.
4. Registrarsi con il profilo proprietario riservato e la chiave privata di attivazione.
5. Aprire BOZZE EMAIL → COLLEGA GMAIL API e autorizzare l'account Google.
6. Aggiungere JARVIS allo spazio Chat e scrivere: `Jarvis, riassumi questo messaggio`.
7. Per continuare una conversazione, rispondere nello stesso thread in cui JARVIS ha già risposto.

## Limiti dichiarati

- Il bot Chat usa una chiave AI server-side indipendente dalle chiavi AI salvate soltanto nel browser. Il server non può leggere il localStorage del browser.
- Senza D1, Gmail non può conservare il refresh token e Google Chat non può ricordare i thread tra eventi.
- Le email vengono inviate soltanto dopo un'azione esplicita e una conferma nell'interfaccia.
- Le autorizzazioni OAuth in modalità Test sono per gli account di test e possono avere limiti di durata/uso stabiliti da Google.
- Il deploy non è verificato su un account Google/Cloudflare reale: completare i test dopo aver configurato dominio, D1 e credenziali.
