# JARVIS PRIME 5.24.5 — Google Chat asincrono con AI Horde

Questa release evita il timeout sincrono di Google Chat. La Pages Function conferma subito la ricezione del messaggio e inserisce un job in Cloudflare Queues. Un Worker separato aspetta AI Horde, salva il risultato e pubblica la risposta tramite Google Chat API.

## Cosa cambia

- La Pages Function non aspetta più la generazione AI.
- Il messaggio viene confermato subito a Google Chat.
- AI Horde viene usato tramite la sua API chat nativa asincrona (`/api/v2/generate/chat/async`) e il relativo endpoint di stato.
- Il consumer riprende lo stesso job dopo un retry: l'ID del job viene usato come `horde.operation_key`, per evitare di inviare richieste AI duplicate.
- La risposta finale viene inviata con `spaces.messages.create` usando `requestId` idempotente.
- La configurazione AI già sincronizzata da AETHER resta cifrata in `aether-prime`; non serve una nuova chiave AI/Groq.

## Architettura e risorse

- Pages project: `jarvis-6c5`
- Binding Pages D1 principale: `AETHER_DB` → `aether-prime-prod` (non modificare)
- Binding Pages Google D1: `GOOGLE_DB` → `aether-prime` (non modificare)
- Queue: `jarvis-google-chat-jobs`
- Pages Queue producer binding: `GOOGLE_CHAT_QUEUE`
- Consumer Worker: `jarvis-google-chat-consumer`
- Consumer Worker D1 binding: `GOOGLE_DB` → `aether-prime`

Cloudflare Pages supporta il producer della Queue, ma non il consumer: per questo è richiesto un Worker separato. La Queue consumer è configurata con batch di un messaggio, concorrenza massima uno, retry ogni 30 secondi e una Dead Letter Queue (`jarvis-google-chat-jobs-dlq`) per conservare i job che superano il numero di tentativi. Il consumer effettua un solo controllo dello stato AI Horde per ogni consegna del messaggio Queue. Se il modello è ancora in coda, il consumer programma un nuovo controllo dopo 30 secondi senza restare in attesa dentro la stessa invocazione. In questo modo ogni invocazione resta breve e non consuma il budget di subrequest del piano Workers Free. Sono configurati fino a 100 tentativi automatici (circa 50 minuti di controlli, salvo ritardi o indisponibilità dei servizi). Ogni consumer ha un limite massimo di 15 minuti di tempo trascorso per invocazione; il singolo controllo usa una sola richiesta di stato.

## 1. Aggiorna il progetto Pages

1. Sostituisci i file del repository GitHub con il contenuto dello ZIP 5.24.5.
2. Mantieni `functions/` nella root e `public/` come directory di output.
3. Pubblica su `main` e attendi il deployment Pages.

Non cambiare `AETHER_DB`, `GOOGLE_DB`, `GOOGLE_CHAT_SERVICE_ACCOUNT_EMAIL` o i Secrets Gmail già impostati.

## 2. Applica la migrazione 0005

Nel dashboard Cloudflare apri D1 → `aether-prime` → Console ed esegui una sola volta il file:

`migrations/0005_google_chat_jobs.sql`

Questa migrazione crea la tabella delle richieste asincrone. Non eseguirla su `aether-prime-prod` e non ripetere le migrazioni 0003 o 0004.

## 3. Crea la Queue

1. Cloudflare Dashboard → **Queues**.
2. Seleziona **Create Queue**.
3. Nome: `jarvis-google-chat-jobs`.
4. Crea la Queue.

Se la Queue esiste già, non crearne una seconda.

## 4. Collega il producer alla Pages Function

Cloudflare Dashboard → Workers & Pages → `jarvis-6c5` → Settings → Bindings → Add → Queue.

Compila:

- Variable name: `GOOGLE_CHAT_QUEUE`
- Queue: `jarvis-google-chat-jobs`
- Environment: Production

Salva e fai un nuovo deployment del progetto Pages perché il binding diventi disponibile.

## 5. Crea il service account per le risposte asincrone

Il service account `service-...@gcp-sa-gsuiteaddons.iam.gserviceaccount.com` mostrato da Google Chat serve alla verifica delle richieste in ingresso: **non è la chiave usata per inviare le risposte asincrone**. Non sostituire `GOOGLE_CHAT_SERVICE_ACCOUNT_EMAIL`.

Crea un service account gestito dall'utente nello stesso progetto Google Cloud della Chat app:

1. Google Cloud Console → IAM e amministrazione → Service account.
2. Crea il service account `jarvis-chat-sender`.
3. Non è necessario assegnare ruoli IAM aggiuntivi per il solo invio tramite lo scope `chat.bot`.
4. Apri il service account → Chiavi → Aggiungi chiave → Crea nuova chiave → JSON.
5. Scarica il JSON e custodiscilo privatamente. È una chiave privata: non caricarla su GitHub e non inviarla in chat.

Il codice usa lo scope `https://www.googleapis.com/auth/chat.bot`, supportato per autenticazione app con service account. L'app JARVIS deve essere presente nella conversazione/spazio in cui invia la risposta.

## 6. Pubblica il consumer Worker

1. Apri la cartella `workers/google-chat-consumer` estratta dallo ZIP.
2. In Cloudflare D1 → `aether-prime` → Settings copia il **Database ID**.
3. Esegui `DEPLOY-CONSUMER.bat`.
4. Incolla il Database ID quando richiesto.
5. Completa l'accesso Wrangler nel browser con lo stesso account Cloudflare.
6. Lo script pubblica `jarvis-google-chat-consumer` e configura il consumer della Queue. La configurazione imposta 100 tentativi e 30 secondi tra i controlli AI Horde.

È necessario Node.js LTS sul PC. Se manca, installalo dal sito ufficiale `https://nodejs.org/` e riapri il BAT.

## 7. Aggiungi i Secrets al Worker consumer

Dopo il deploy, Cloudflare Dashboard → Workers & Pages → `jarvis-google-chat-consumer` → Settings → Variables and Secrets → Production.

Aggiungi **due Secrets**:

| Nome | Tipo | Valore |
|---|---|---|
| `GOOGLE_TOKEN_ENCRYPTION_KEY` | Secret | Lo stesso identico valore già usato dal progetto Pages `jarvis-6c5`. Non generarne uno diverso. |
| `GOOGLE_CHAT_SENDER_SERVICE_ACCOUNT_JSON` | Secret | L'intero contenuto del JSON scaricato per `jarvis-chat-sender`, incollato integralmente. |

Il D1 binding `GOOGLE_DB` e il consumer della Queue sono già dichiarati nel file Wrangler del Worker. Non aggiungere `JARVIS_CHAT_AI_API_KEY`, `GROQ_API_KEY` o una seconda chiave AI: il Worker legge il profilo AI cifrato dal database `aether-prime`.

**Importante:** il Secret `GOOGLE_TOKEN_ENCRYPTION_KEY` del consumer deve essere identico a quello di Pages, altrimenti il consumer non può decifrare il profilo AI già sincronizzato.

## 8. Verifica

1. In Workers & Pages, controlla che `jarvis-google-chat-consumer` sia attivo e che sia collegato alla Queue `jarvis-google-chat-jobs`.
2. In Pages → `jarvis-6c5` → Bindings, controlla che `GOOGLE_CHAT_QUEUE` punti a `jarvis-google-chat-jobs`.
3. Apri AETHER con il profilo proprietario, seleziona AI Horde in **CONNESSIONE AI** e premi **SALVA PROVIDER** per sincronizzare il profilo.
4. Invia un messaggio nella chat privata con JARVIS.

Risposta prevista: prima un breve messaggio di presa in carico; poi la risposta finale del bot quando AI Horde ha terminato.

## Secrets e binding da NON cambiare

Mantieni quelli esistenti: `FOGLABS_OWNER_CLAIM_SECRET`, `FOGLABS_OWNER_CODE`, `FOGLABS_SESSION_SECRET`, `GOOGLE_CHAT_WEBHOOK_URL`, credenziali OAuth Gmail, `GOOGLE_TOKEN_ENCRYPTION_KEY` di Pages e `GOOGLE_CHAT_SERVICE_ACCOUNT_EMAIL`.

Il nuovo Worker consumer ha solo i due Secrets indicati al punto 7. `GOOGLE_CHAT_QUEUE` è un Queue binding, non un Secret.

## Diagnostica

- Se Chat non mostra il messaggio di presa in carico: controlla il binding Pages `GOOGLE_CHAT_QUEUE` e il deployment Pages.
- Se compare la presa in carico ma non arriva la risposta finale: apri i logs del Worker `jarvis-google-chat-consumer`.
- `GOOGLE_TOKEN_ENCRYPTION_KEY ... identici`: i due Secret non corrispondono.
- `GOOGLE_CHAT_SENDER_SERVICE_ACCOUNT_JSON`: il JSON manca o non contiene `client_email` e `private_key`.
- `AI Horde HTTP 403/404`: modello non disponibile o nessun worker chat eleggibile per quel modello.
- `Google Chat API HTTP 403`: verifica che l'app JARVIS sia aggiunta alla conversazione e che il service account JSON appartenga al progetto Google Cloud della Chat app.

Nessun database viene eliminato o ricreato da questa release.
