AETHER / JARVIS PRIME 5.22.0 — PROFESSIONAL EXPANSION

Questa release estende la sezione PRIME con la Professional Edition, il catalogo dei moduli richiesti, 7 workspace operativi aggiuntivi, comandi vocali e Professional Mode.

PUBBLICAZIONE: sostituisci i file del repository con il contenuto del pacchetto. Mantieni functions/ nella root e public/ come output Cloudflare Pages.

DATABASE: non sono richieste nuove migrazioni per questa release. Personal Manager usa `prime_owner_workspace` esistente e conserva due date/priority nel campo meta_json. I moduli che archiviano o cercano elementi richiedono il binding D1 `AETHER_DB` e la migrazione precedente `0002_prime_workspace.sql`.

ACCESSO: il catalogo PRIME e i workspace sono serviti dopo verifica della sessione proprietario `Fog user 2024 05`; i dati D1 sono isolati tramite il subject verificato dal server. Non aggiungere o modificare Secrets per questa release.

PROFESSIONAL MODE: scelta casuale 50/50 tra player Spotify ufficiali per The Avengers (Alan Silvestri) e Back In Black (AC/DC). Jarvis non annuncia la traccia scelta. L'autoplay può essere bloccato dal browser/Spotify; in quel caso premi Play nel player. Nessun file audio commerciale è incluso.

STATO: schede non operative o parziali sono dichiarate come tali e non presentano pulsanti finti. Vedi RELEASE-5.22.0-PRIME-PROFESSIONAL-EXPANSION.md e TEST-REPORT-5.22.0.txt.
