# AETHER 5.16.0 — Profili di avvio e invio Gmail tramite webhook

## Profilo all'avvio

Dopo l'animazione del reattore, prima di mostrare la dashboard JARVIS, compare la schermata **NOME UTENTE**. Il profilo viene salvato nel browser usato. Il nome riservato `FOGLABS_OWNER_CODE` da solo non basta: il profilo proprietario richiede anche la chiave privata `FOGLABS_OWNER_CLAIM_SECRET`. Vedi `COLLEGA-GOOGLE-CHAT.md` per la configurazione aggiornata. Gli altri nomi diventano profili membro.

Il ruolo mostrato nell'interfaccia non sostituisce l'autenticazione server: l'API rilascia un token HMAC firmato e il backend lo verifica prima di consentire l'invio Gmail. Il token ha validità di 30 giorni. Cambiare il ruolo in localStorage non abilita l'invio.

## Collegare Gmail con Google Apps Script

1. Apri `script.google.com` con l'account Gmail dal quale vuoi inviare.
2. Crea un progetto Apps Script e incolla `integrations/google-apps-script/Code.gs`.
3. Seleziona `generateAetherWebhookSecret` e premi **Esegui**. Concedi i permessi richiesti a Gmail. Copia il valore `AETHER_WEBHOOK_SECRET` dai log di esecuzione.
4. Apri **Impostazioni progetto → Proprietà script** e verifica che la proprietà `AETHER_WEBHOOK_SECRET` sia presente. Non pubblicarla e non incollarla nel repository.
5. Vai su **Distribuisci → Nuova distribuzione → App web**. Seleziona **Esegui come: Me** e **Chi ha accesso: Chiunque**. Distribuisci e copia l'URL che termina con `/exec`.
6. In Cloudflare → Workers & Pages → progetto Pages → **Settings → Variables and Secrets**, aggiungi come *Secrets*:
   - `FOGLABS_OWNER_CODE`: il valore privato scelto per il nome utente proprietario; non inserirlo nei file del repository.
   - `FOGLABS_SESSION_SECRET`: una stringa casuale di almeno 32 caratteri.
   - `FOGLABS_OWNER_CLAIM_SECRET`: chiave privata casuale di almeno 32 caratteri, necessaria per attivare il profilo proprietario.
   - `GMAIL_WEBHOOK_SECRET`: lo stesso valore `AETHER_WEBHOOK_SECRET` generato da Apps Script.
   - `GMAIL_WEBHOOK_URL`: l'URL della Web App Apps Script che termina con `/exec`.
7. Salva e fai un nuovo deploy Pages. Nel sito registrati usando come nome utente esattamente il valore privato che hai impostato in `FOGLABS_OWNER_CODE`; la barra superiore mostrerà **PROPRIETARIO**.
8. Apri **BOZZE MAIL**, crea una bozza, verifica indirizzo, oggetto e testo, quindi premi **INVIA CON GMAIL · CONFERMA**. Compare una seconda richiesta di conferma. Soltanto dopo la conferma il webhook usa Gmail per inviare.

### Regole di invio

- Nessun invio automatico dopo la generazione della bozza o una semplice conversazione.
- Serve il profilo proprietario e una sessione valida.
- Un solo destinatario per invio; niente CC, BCC o allegati.
- Limite di sicurezza Apps Script: 12 invii al giorno tramite questo endpoint.
- L'invio è sempre subordinato al pulsante e alla conferma con il riepilogo.
- L'URL e il segreto del webhook restano lato server Cloudflare; non inserirli nel JavaScript pubblico.

### Nota sulla distribuzione Apps Script

L'accesso della Web App deve essere `Chiunque`, perché la chiamata è server-to-server da Cloudflare. La protezione è il segreto lungo custodito nelle Proprietà script e nei Secrets Cloudflare; non inviare il segreto alla pagina del browser. Se l'organizzazione Google Workspace impedisce l'accesso `Chiunque`, il webhook non potrà essere raggiunto con questa configurazione.

## Profilo locale Windows

La schermata nome utente è disponibile anche nella versione locale. Nella modalità locale il profilo è salvato nel browser locale e viene classificato come membro; la verifica proprietario e l'invio Gmail tramite webhook sono disponibili nel deploy Cloudflare configurato con i quattro Secrets qui sopra. Non vengono memorizzate password Gmail.
