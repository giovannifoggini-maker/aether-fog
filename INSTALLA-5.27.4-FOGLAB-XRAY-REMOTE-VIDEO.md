# INSTALLAZIONE — JARVIS PRIME 5.27.4 / FOG LAB

## 1. Aggiorna i file
1. Fai una copia del repository/cartella attuale.
2. Estrai lo ZIP completo 5.27.4.
3. Aggiorna il repository GitHub con tutti i file e le cartelle del pacchetto, mantenendo la struttura: `functions/`, `migrations/`, `public/`, `assets/`, `tests/` e `scripts/`.
4. Pubblica sul branch collegato a Cloudflare Pages.

## 2. Applica la migrazione D1 (necessaria per il video)
La nuova funzione di revisione video usa colonne aggiuntive per tipo media, identificativo del segmento e conferma della revisione.

1. Apri Cloudflare Dashboard → **Workers & Pages** → **D1 SQL Database**.
2. Seleziona il database generale **`aether-prime-prod`**, collegato al binding `AETHER_DB`.
3. Apri **Console**.
4. Apri il file `migrations/0007_remote_video_review.sql` nello ZIP e copia tutto il contenuto.
5. Esegui lo SQL una sola volta.

La migrazione aggiunge `frame_mime_type`, `frame_client_id`, `review_seq`, `review_client_id`, `review_status`, `review_summary` e `reviewed_at_ms` alla tabella `prime_remote_camera_sessions`.

**Non usare il database `aether-prime` / `GOOGLE_DB` delle integrazioni Google.** Se la console segnala che una colonna esiste già, verifica lo schema prima di ripetere qualsiasi query: non rilanciare gli `ALTER TABLE` già riusciti.

## 3. Ricarica JARVIS
1. Attendi che il deploy Cloudflare Pages sia completato.
2. Apri JARVIS nello stesso browser e premi `CTRL + F5`.
3. Non cancellare `localStorage` e non rimuovere i dati del sito: i profili AI e i dati locali FOG LAB vivono nel browser.
4. Il Desktop Agent già usato per MorseChat/Windows non cambia in questa release; non è necessario reinstallarlo o rifare il pairing desktop.

## 4. FOG XRAY · vista esplosa 3D
1. Apri la categoria autonoma **FOG LAB**.
2. Scegli **FOG XRAY · ESPLOSO 3D AI**.
3. Carica da una a quattro immagini nitide dell'oggetto (meglio viste frontale, laterale e superiore).
4. Inserisci la larghezza reale misurata in millimetri. Aggiungi altezza e profondità se le conosci.
5. Seleziona un modello Vision AI Horde con worker disponibili.
6. Aggiungi eventuali dettagli tecnici e premi **ANALIZZA IMMAGINE + GENERA ESPLOSO 3D**.
7. Usa il cursore per esplodere/ricomporre le parti, ruota il modello trascinando e controlla quote, descrizioni e confidenza.
8. Premi **SALVA NEL REGISTRO FOG LAB** per archiviare il risultato.

Le dimensioni ricavate dall'IA sono stime, non misure verificate. Non usare il modello per lavorazioni o tolleranze senza misurazioni reali e verifica CAD.

## 5. Vecchio telefono · invio video segmentato
1. In JARVIS apri **FOG LAB → REMOTE LAB CAMERA · TELEFONO** (oppure il pannello Visione e la sezione Remote Scanner).
2. Lascia attivo **ANALISI AUTOMATICA DEI SEGMENTI · AI HORDE** e verifica che lo slot AI Horde abbia una chiave e un modello Vision disponibili. Se l'AI non risponde, i segmenti verranno classificati incerti e non eliminati.
3. Premi **GENERA CODICE + QR**.
4. Scansiona il QR con il vecchio telefono, apri la pagina e premi **COLLEGA E ATTIVA FOTOCAMERA**. Concedi il permesso fotocamera.
5. Sul telefono premi **ATTIVA LIVE BUFFER**. Vedrai `REC · VIDEO ONLY · AUDIO OFF` e il contatore della coda.
6. Tieni aperta la pagina e, quando possibile, lo schermo acceso. La registrazione è visibile e il microfono resta escluso.
7. JARVIS riceve un segmento alla volta, ne estrae tre fotogrammi e usa Vision AI per la classificazione. I segmenti non rilevanti vengono eliminati solo dopo il verdetto `discard`; quelli importanti vengono registrati nel workspace FOG LAB e lasciati scaricabili sul telefono; quelli incerti restano scaricabili.
8. Scarica i clip importanti/incerti dalla sezione **SEGMENTI CONSERVATI** prima di disconnettere o ricaricare la pagina.
9. Per interrompere la registrazione, disattiva **LIVE BUFFER**. I segmenti già in coda continueranno a essere inviati/revisionati. Poi puoi premere **DISCONNETTI E SPEGNI**.

### Comportamento e limiti del telefono
- I segmenti durano circa 4 secondi e vengono inviati in sequenza; non è un flusso video continuo a latenza zero.
- La coda si ferma temporaneamente quando raggiunge 8 segmenti e riprende dopo che JARVIS ha finito di elaborare e ha liberato spazio.
- Se il browser del vecchio telefono non supporta `MediaRecorder` per WebM/MP4, usa gli scatti JPEG oppure un browser più recente.
- Il sistema richiede Wake Lock schermo dove supportato, ma il risparmio energetico del telefono può comunque sospendere la pagina. Non chiudere la scheda durante la registrazione.
- Il filmato completo non viene salvato su D1: FOG LAB conserva il riepilogo dell'evento importante, il video importante resta come download temporaneo sul telefono. I link temporanei si perdono se la pagina viene ricaricata o chiusa.

## 6. Nessun altro intervento richiesto
- Nessun nuovo Secret Cloudflare.
- Nessuna modifica al database Google `aether-prime` / binding `GOOGLE_DB`.
- Nessun reinstall del Desktop Agent 1.3.0.
- Il solo aggiornamento D1 richiesto per la revisione video è `0007_remote_video_review.sql`, se non è già stato applicato.
