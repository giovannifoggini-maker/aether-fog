# JARVIS PRIME 5.28.0 — FOG LAB Unified Departments

## Obiettivo

Riordinare i moduli FogLabs in reparti coerenti e renderli utilizzabili dal dispatcher vocale Aether. Questa release non introduce soltanto collegamenti grafici: aggiunge renderer dedicati, operazioni di ricerca/analisi dove disponibili e instradamento vocale verso i moduli esistenti.

## Nuova struttura FOG LAB

### AETHER CORE
- Diagnostica degli endpoint proprietari `/api/owner/health` e `/api/owner/status`.
- Stato configurazione del provider AI, del workspace D1 e del Desktop Agent.
- Indicatori browser: thread esposti, stima device memory, heap JS quando disponibile, rete e visibilità.
- Registro attività recente e azioni di recupero non distruttive.

### FOG RESEARCH
- Ricerca web con risultati e collegamenti cliccabili.
- Sintesi e brainstorm mediante il provider AI già configurato.
- FOG WEB SCAN, FOG FACT CHECK, FOG TREND e FOG COMPARE.
- FOG LINK MAP con relazioni euristiche tra domini/termini, esplicitamente non probatorie.
- FOG DOCUMENT AI per PDF testuali e formati testuali supportati.
- FOG KNOWLEDGE come archivio trasversale dei rapporti e dei progetti salvati nel workspace.

### FOG VISION
- Accesso agli strumenti già presenti: camera, Remote Lab Camera, FOG XRAY, document scanner, QR, Image Lab e PDF Lab.
- Stato permessi camera e lista degli eventi visuali archiviati, dove disponibili.

### FOG ROBOTICS
- Board Manager informativo per ESP32-S3/T-Embed, Arduino Uno/Mega, RP2040/Pico e mCore.
- Accesso a Micro Lab, ESP32 Control Center, Circuits, CAD e viewer 3D.
- Dichiarazione esplicita dei prerequisiti per build, flash e seriale.

### FOG AUTOMATION
- Riutilizza il motore automazioni esistente.
- Le azioni eseguibili sono una allowlist di moduli registrati; nessuna shell arbitraria viene esposta.

## Integrazione vocale

Il dispatcher ora riconosce e instrada le espressioni Aether per:
- aprire reparti e strumenti specializzati;
- eseguire fact-check e confronti;
- aprire la diagnostica AETHER CORE;
- aprire Document AI;
- usare le operazioni già presenti di FOG MICRO LAB (creazione progetto, generazione/modifica sorgenti, selezione file, spiegazione, pre-check statico, salvataggio, elenco e caricamento progetti);
- avviare e consultare FOG RESEARCH;
- richiamare FOG CIRCUITS per calcoli e simulazioni già implementati;
- eseguire automazioni che puntano ai moduli consentiti.

Il prefisso vocale `Aether` viene normalizzato anche nel matcher delle automazioni, senza forzare l'interfaccia nella superficie PRIME.

## Dati e compatibilità

- Riutilizza il workspace D1 esistente e i fallback locali già presenti.
- Nessuna nuova migrazione D1 richiesta.
- Nessun nuovo Secret o provider obbligatorio introdotto.
- Mantiene la versione AI Horde, le ottimizzazioni camera e le correzioni D1 della release 5.27.x.
- Root/public `index.html`, `prime-workspace.js`, `sw.js` e `manifest.webmanifest` sincronizzati.

## Limiti dichiarati

La compilazione Arduino CLI / ESP-IDF e il flash firmware non sono automaticamente attivi in questa release: richiedono toolchain e hardware sul PC. Il pannello Schematic conduce al modulo FOG CIRCUITS esistente, non sostituisce un CAD professionale come KiCad. Le fonti Research sono risultati e snippet e non vengono presentate come verifica integrale di ogni pagina. L'analisi di documenti scansionati richiede il flusso OCR esistente. Gli stati fisici delle schede sono "non testati" finché non viene effettuata una verifica hardware reale.

## Test

- 421 test Python superati.
- 74 test Node superati.
- `npm run check:python` superato.
- `npm run check:js` superato.
- `npm run check:pages` superato.
- Controllo di sincronizzazione root/public superato.
