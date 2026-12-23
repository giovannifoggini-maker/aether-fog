# JARVIS PRIME 5.27.9 — FOG LAB Voice Module Integration

## Obiettivo

I moduli FOG LAB non sono più soltanto voci di navigazione: il dispatcher vocale Aether inoltra i comandi operativi ai metodi reali dei moduli Micro Lab, Research e Circuits.

## FOG MICRO LAB — operazioni disponibili con la voce

Esempi di comandi (il prefisso «Aether» è facoltativo quando il riconoscimento vocale lo rimuove già):

- «Aether, apri FOG MICRO LAB».
- «Aether, crea progetto per ESP32-S3 chiamato BancoSensori».
- «Aether, genera codice per ESP32-S3 che legga il sensore descritto nel progetto».
- «Aether, modifica il codice per migliorare la lettura del sensore» (usa il progetto aperto e il file attivo).
- «Aether, seleziona file src/main.ino».
- «Aether, aggiungi file src/sensors.cpp».
- «Aether, spiega codice attivo».
- «Aether, verifica codice firmware».
- «Aether, salva progetto micro».
- «Aether, elenca progetti firmware».
- «Aether, carica progetto firmware BancoSensori».
- «Aether, esporta progetto firmware».

Il progetto attivo è ricordato nel browser. Quando FOG MICRO LAB viene riaperto, il sistema ripristina l'ultimo progetto salvato e seleziona il file principale. Le operazioni di generazione e modifica usano il provider AI configurato nello slot attivo; le modifiche vengono salvate nel workspace proprietario D1, con ripiego locale nel browser se D1 non è disponibile.

### Limiti dichiarati

`BUILD PREFLIGHT` è un controllo statico di struttura: verifica la presenza di `setup()`/`loop()` per lo sketch principale, i nomi file e alcuni errori di base. **Non è una compilazione Arduino CLI / ESP-IDF e non produce un firmware BIN/HEX.** Il codice generato va controllato, compilato con il toolchain corretto e verificato sulla revisione hardware reale prima del caricamento.

## FOG RESEARCH — operazioni vocali disponibili

- «Aether, apri FOG RESEARCH».
- «Aether, avvia ricerca».
- «Aether, ricerca approfondita su ESP32-S3 datasheet».
- «Aether, cerca sul web protocollo I2C».
- «Aether, ricerca persona pubblica [nome]».
- «Aether, riassumi ultima ricerca».
- «Aether, mostra le fonti ultima ricerca».
- «Aether, salva ultimo rapporto di ricerca».

La ricerca recupera risultati web e link pubblici tramite `/api/research`; la sintesi AI usa il provider configurato nello slot attivo. I link sono cliccabili nel modulo. I rapporti possono essere salvati nel workspace D1.

Le ricerche riferite a persone sono limitate a personaggi pubblici e informazioni professionali pubblicamente pertinenti; non viene creato un dossier su privati e non vengono cercati indirizzi, recapiti o dati sensibili. I risultati web sono estratti/snippet, non una verifica automatica dell'intero contenuto di ogni pagina: controllare le fonti originali.

## Altri moduli

- Le operazioni vocali per FOG CIRCUITS LAB richiamano i calcolatori reali del partitore resistivo e della risposta RC.
- I comandi per aprire i moduli esistenti continuano a usare il manifest e il dispatcher PRIME.
- I comandi possono iniziare con «Aether» oppure essere inviati senza nome; la normalizzazione non cambia la wake word configurata e non cambia l'identità vocale Aether.

## Persistenza e requisiti

- Richiede il profilo proprietario PRIME già verificato.
- Richiede il provider AI configurato per generare/spiegare codice e sintetizzare le ricerche.
- Micro Lab salva nel workspace `knowledge` con `meta.module = fog-micro-lab`; l'ultimo progetto selezionato viene ricordato in localStorage.
- Research salva i rapporti in `knowledge` con `meta.module = fog-research`.
- Nessuna nuova migrazione D1 o nuova variabile Cloudflare richiesta.
- Gli asset `prime-workspace.js` root/public sono sincronizzati; il caricamento usa cache-busting `v=5279`.

## Verifiche

- `npm run check:python`
- `npm run check:js`
- `npm run check:pages`
- `npm test`

La suite copre il riconoscimento dei comandi vocali e i contratti dei moduli. Non sostituisce un collaudo con il browser, l'account AI, i dispositivi USB e i microcontrollori fisici dell'utente.
