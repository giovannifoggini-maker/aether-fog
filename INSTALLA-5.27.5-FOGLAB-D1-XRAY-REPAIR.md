# Installazione JARVIS PRIME 5.27.5

1. Estrai lo ZIP completo e aggiorna il repository GitHub con tutti i file.
2. Pubblica il branch su Cloudflare Pages.
3. Verifica che il binding `AETHER_DB` punti a `aether-prime-prod`. La tabella base `prime_remote_camera_sessions` deve essere stata creata in precedenza con `migrations/0006_remote_camera.sql`.
4. **Non rieseguire `migrations/0007_remote_video_review.sql`.** La 5.27.5 verifica e aggiunge le colonne mancanti solo dopo aver riconosciuto una sessione telefono valida o un proprietario autenticato. Non vengono cancellati sessioni o dati.
5. Ricarica JARVIS con `CTRL + F5` e, sul telefono, ricarica `phone-camera.html`; ricollega il telefono con un nuovo QR se la sessione precedente è scaduta.
6. In `CONNESSIONE AI`, verifica che lo slot AI Horde abbia una chiave salvata. Poi apri FOG LAB → FOG XRAY: scegli un modello compatibile con immagini (quelli con worker online sono preferiti; con zero worker potrebbe esserci attesa), carica una foto nitida e inserisci la larghezza reale dell'oggetto in mm.

## Se qualcosa non è disponibile

- Se compare `Tabella base mancante`, applica una sola volta `migrations/0006_remote_camera.sql` al D1 collegato ad `AETHER_DB`.
- Se XRAY segnala zero worker, il modello compatibile resta selezionabile ma la richiesta può restare in coda o essere rifiutata dal servizio. Scegline uno con worker online quando disponibile.
- Se WebGL non è disponibile, viene mostrata la modalità schematica 2D di riserva. Per il 3D interattivo abilita accelerazione hardware/WebGL nel browser.
- Se l'analisi AI fallisce, il messaggio del pannello riporta HTTP e dettaglio restituito dal provider; nessuna quota stimata va usata come misura di produzione.

Non sono richiesti nuovi Secrets, nuove migrazioni Google o pairing del Desktop Agent.
