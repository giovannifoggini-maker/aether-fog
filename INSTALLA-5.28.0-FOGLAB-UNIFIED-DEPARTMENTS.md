# Installazione — JARVIS PRIME 5.28.0 · FOG LAB Unified Departments

1. Estrai lo ZIP completo in una cartella nuova.
2. Aggiorna il repository GitHub con **tutto** il contenuto del pacchetto, mantenendo la struttura delle cartelle.
3. Pubblica il branch collegato a Cloudflare Pages.
4. Attendi che il deployment Pages risulti completato, quindi ricarica Aether con `CTRL + F5`.
5. Mantieni i dati del browser e il profilo proprietario: non cancellare localStorage e non scollegare il Desktop Agent.
6. **Non sono richieste nuove migrazioni D1 o nuovi Secrets.** I reparti riutilizzano il workspace proprietario e gli endpoint già presenti.

## Requisiti

- Accesso con il profilo proprietario PRIME.
- Uno slot AI configurato per generare codice, sintetizzare ricerche e analizzare documenti.
- Connessione web per FOG RESEARCH e FOG TREND.
- Permessi espliciti del browser per fotocamera e seriale quando richiesti.
- Desktop Agent associato per i comandi locali che lo richiedono.

## Reparti inclusi

- **AETHER CORE:** stato dei servizi, controlli health/status, capacità esposte dal browser, Desktop Agent e attività recenti. Non legge tutte le metriche hardware del sistema operativo e non esegue riparazioni distruttive automatiche.
- **FOG RESEARCH:** ricerca web con link e snippet, sintesi AI, fact-check, trend, confronto, mappa euristica delle fonti, analisi di documenti locali e FOG KNOWLEDGE.
- **FOG VISION:** accesso a camera/Remote Lab Camera, FOG XRAY, scanner, QR, Image Lab e PDF Lab.
- **FOG ROBOTICS:** accesso a FOG MICRO LAB, ESP32 Control Center, FOG CIRCUITS, CAD e viewer 3D.
- **FOG AUTOMATION:** automazioni costruite soltanto sulle azioni registrate e consentite.
- **FOG KNOWLEDGE:** ricerca nell'archivio condiviso dei rapporti, delle analisi e dei progetti FogLabs.

## Prove vocali consigliate

Usa il nome **Aether** nei comandi:

1. «Aether, apri FOG LAB».
2. «Aether, apri AETHER CORE» e poi «Aether, esegui la diagnostica del sistema».
3. «Aether, apri FOG VISION».
4. «Aether, apri FOG ROBOTICS» e poi «Aether, apri FOG MICRO LAB».
5. «Aether, crea progetto per ESP32-S3 chiamato BancoSensori».
6. «Aether, genera codice per ESP32-S3 che legga un sensore».
7. «Aether, verifica codice firmware» e «Aether, salva progetto micro».
8. «Aether, ricerca approfondita su ESP32-S3».
9. «Aether, avvia fact check su [affermazione tecnica]».
10. «Aether, confronta ESP32-S3 con RP2040».
11. «Aether, apri FOG DOCUMENT AI».
12. «Aether, apri FOG AUTOMATION».

## Limiti tecnici da conoscere

- FOG RESEARCH mostra fino a cinque risultati recuperati dal servizio web e li sintetizza usando gli estratti disponibili. Non dichiara di aver letto l'intero contenuto di pagine che non sono state effettivamente aperte.
- FOG LINK MAP mostra somiglianze di dominio e lessicali tra le fonti; non prova relazioni personali, societarie o causali.
- FOG DOCUMENT AI estrae testo da documenti supportati. PDF scansionati senza livello testuale richiedono OCR tramite FOG SCAN; non viene dichiarato supporto OCR automatico in questo modulo.
- Le ricerche su persone sono limitate a figure pubbliche e informazioni professionali pertinenti pubblicate apertamente; non crea dossier su privati né raccoglie recapiti, indirizzi o dati sensibili.
- FOG MICRO LAB crea e gestisce file sorgente e può eseguire controlli statici. La compilazione effettiva richiede Arduino CLI / ESP-IDF configurati sul PC; il flash richiede una scheda collegata e conferma dell'utente.
- FOG ROBOTICS è un centro di accesso e coordinamento: mostra la disponibilità reale solo dove esiste un controllo del dispositivo. Non simula una connessione hardware assente.
- FOG CIRCUITS offre calcoli didattici e simulazioni a bassa tensione; non è un CAD elettrico professionale né uno strumento di certificazione.
- AETHER CORE legge lo stato dei servizi e le capacità esposte dal browser; le informazioni CPU/RAM sono stime o valori limitati dal browser, non una telemetria completa del sistema operativo.

## Se qualcosa non si apre

Apri la console del browser, annota il primo errore rosso e verifica che il deployment Cloudflare Pages abbia pubblicato `index.html` e `prime-workspace.js` della stessa build. Il file root e la copia `public/` sono sincronizzati nel pacchetto.
