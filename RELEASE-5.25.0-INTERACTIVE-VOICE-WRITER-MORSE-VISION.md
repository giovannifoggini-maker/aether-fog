# JARVIS PRIME 5.25.0 — Interactive Voice, Fog Writer, MorseChat Bridge & AI Vision

Questa release parte da JARVIS PRIME 5.24.5 e mantiene le integrazioni Gmail OAuth e Google Chat asincrono con AI Horde già presenti.

## Nuove funzioni

### Voce interattiva
- Il rilevamento della parola di attivazione durante la voce di JARVIS resta attivo.
- È stato aggiunto il pulsante **INTERROMPI E PARLA**, mostrato mentre JARVIS sta parlando e l'ascolto è attivo.
- L'interruzione ferma la voce e riapre l'acquisizione; l'invio continua a seguire la pausa configurata nell'interfaccia.

### FOG WRITER BOT (PRIME)
- Nuovi testi: email, messaggi, relazioni/report, post social, descrizioni e testi informativi.
- Tono configurabile: professionale, cordiale, formale, semplice, persuasivo o tecnico.
- Azioni AI: genera, riscrive, sintetizza, espande e migliora.
- Risultato modificabile, copiabile, scaricabile e salvabile in Fog Knowledge.
- Usa il provider cloud e lo slot già selezionati in AETHER. Non richiede una nuova chiave AI.

### FOG MORSECHAT BRIDGE (PRIME)
- Apre il sito MorseChat in una finestra separata.
- Trasmissione diretta Windows: seleziona il testo, velocità WPM, controlla l'anteprima e conferma esplicitamente l'invio.
- Il ponte cerca una sola finestra MorseChat identificabile; se non la trova o ne trova più di una, non invia.
- L'invio può essere interrotto. Se la finestra perde il primo piano, la trasmissione viene arrestata.
- Ricezione: condivisione esplicita della scheda/finestra MorseChat con audio, rilevamento del tono via AudioWorklet e decodifica Morse in testo.
- Il trasmettitore da tastiera è disponibile soltanto su Windows desktop con AETHER avviato tramite `AVVIA-JARVIS.bat`. La pagina Cloudflare non può premere tasti sul PC.
- Il codice e gli asset decoder riutilizzati da FogSignal sono accompagnati dalla licenza MIT in `FOGSIGNAL-MORSECHAT-LICENSE.txt`.

### FOG VISION — ANALIZZA CON IA
- La fotocamera e il rilevamento oggetti locale già presenti restano disponibili.
- Nuovo pulsante **ANALIZZA CON IA**: invia uno snapshot soltanto quando viene premuto.
- L'elenco dei modelli viene letto dinamicamente da AI Horde e mostra soltanto modelli che dichiarano input `image` e worker online.
- Il prompt descrive ciò che è visibile, dichiara l'incertezza e non identifica persone né deduce caratteristiche sensibili o diagnosi.
- Il flusso ridimensiona e comprime lo snapshot prima dell'invio. I modelli disponibili e i worker possono cambiare nel tempo.
- Se AI Horde restituisce `403 TimeoutIP`, l'interfaccia mostra il blocco e non ripete automaticamente la richiesta. Questa release non tenta di aggirare i blocchi di AI Horde.

## Configurazione e compatibilità

- Nessuna nuova migrazione D1.
- Nessun nuovo Secret Cloudflare.
- Non cambiare `AETHER_DB` → `aether-prime-prod` né `GOOGLE_DB` → `aether-prime`.
- Non modificare la Queue `jarvis-google-chat-jobs`, il binding `GOOGLE_CHAT_QUEUE`, il Worker `jarvis-google-chat-consumer` o i Secrets Gmail/Google Chat.
- Fog Writer e AI Vision usano lo slot AI Horde già configurato in AETHER. Se AI Horde è ancora in `403 TimeoutIP`, la generazione Writer e l'analisi Vision possono essere temporaneamente indisponibili; il resto dell'interfaccia continua a funzionare.

## Pubblicazione Cloudflare Pages

1. Estrai questo ZIP.
2. Sostituisci i file del repository GitHub con il contenuto completo di questa release e fai commit su `main`.
3. Mantieni la directory di output Cloudflare Pages `public`, il comando di build vuoto e `functions/` nella root.
4. Attendi il deployment Production.
5. Apri AETHER e aggiorna con `CTRL+F5`.

Non servono migrazioni o nuovi binding per la release 5.25.0.

## Uso della versione Windows

1. Estrai l'intero ZIP in una cartella normale.
2. Avvia `AVVIA-JARVIS.bat` e lascia aperta la finestra del server locale.
3. Apri PRIME → **FOG MORSECHAT BRIDGE**.
4. Apri MorseChat in una finestra dedicata. Prima di inviare, controlla stanza e testo e seleziona la conferma.
5. Per ricevere, premi **CONDIVIDI AUDIO MORSECHAT** e scegli la scheda MorseChat attivando la condivisione audio.

Per la ricezione audio servono un browser aggiornato (Chrome/Edge) e un contesto HTTPS o localhost. L'audio condiviso viene elaborato nel browser; non viene salvato dal ponte.

## Verifiche svolte

- Python: `python -m unittest discover -s tests -v` — 259 test superati.
- Node.js: `node --test tests/*.test.mjs` — 30 test superati, inclusi i test del decoder Morse e dell'AudioWorklet.
- `npm run check:python` — superato.
- `npm run check:js` — superato.
- `npm run check:pages` — superato.

Le verifiche sono locali e automatiche. Non equivalgono a una prova live del tuo account AI Horde, della videocamera, di Windows o della stanza MorseChat.


## Release 5.25.2 — PRIME visuals
Le immagini molto elaborate sono state sostituite da icone SVG semplici e monocromatiche. Il Bridge MorseChat si trova nel gruppo SYSTEMS & DEVICES, terza scheda, dopo FOG AUDIO e FOG VISION.
