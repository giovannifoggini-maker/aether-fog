# JARVIS PRIME 5.29.1 — account semi-proprietario greg

## Ruolo
- Username riservato: `greg` (case-insensitive).
- Ruolo server-side: `semi_owner`.
- Accesso: JARVIS PRIME, FOG LAB e workspace D1 separato per `greg`.
- Non autorizzato: Gmail, Google Chat, viewer 3D con ticket proprietario, abbinamento Remote Scanner/telefono, e i pannelli principali ESP32/DEV/Gmail/Google Chat.
- Il proprietario principale mantiene tutti i permessi esistenti.

## Secret Cloudflare obbligatorio
L'account non viene attivato finché non è configurato il secret `FOGLABS_SEMI_OWNER_PASSWORD`.
Non inserire la password nel codice, nello ZIP, in GitHub o in `.dev.vars.example`.

Dashboard Cloudflare:
1. Apri **Workers & Pages** e seleziona il progetto Pages `jarvis-6c5`.
2. Apri **Settings → Variables and Secrets**.
3. Nella sezione **Production**, aggiungi un secret chiamato `FOGLABS_SEMI_OWNER_PASSWORD`.
4. Inserisci il valore password che vuoi usare per l'account `greg`. È preferibile scegliere una password nuova e unica, diversa da quella condivisa nella conversazione.
5. Verifica che sia già presente anche `FOGLABS_SESSION_SECRET` con almeno 32 caratteri.
6. Salva e avvia un nuovo deployment Pages perché le Functions ricevano il secret.

Per l'ambiente locale, crea un file `.dev.vars` non versionato e aggiungi `FOGLABS_SEMI_OWNER_PASSWORD=...`.

## Registrazione
1. Apri JARVIS sul sito aggiornato.
2. Premi il badge **PROFILO**.
3. Inserisci `greg`: comparirà il campo password.
4. Inserisci la password configurata come Secret Cloudflare e premi **CONTINUA IN JARVIS**.
5. Il badge mostrerà `greg · SEMI-OWNER`.

La password viene inviata solo all'endpoint di registrazione via HTTPS e non viene scritta in `localStorage`. Il browser conserva soltanto il token di sessione firmato HMAC (durata massima 30 giorni).

## Revoca e sicurezza
La firma del token semi-proprietario dipende sia da `FOGLABS_SESSION_SECRET` sia da `FOGLABS_SEMI_OWNER_PASSWORD`. Modificando il secret password, le sessioni `greg` già rilasciate diventano non valide: il profilo dovrà essere registrato di nuovo.
Il server applica anche un limite best-effort di 7 tentativi errati per IP ogni 15 minuti per istanza Edge. La protezione principale resta il secret Cloudflare e la sessione HMAC.

Non serve alcuna migrazione D1: il workspace è già isolato tramite `owner_id = greg`.
