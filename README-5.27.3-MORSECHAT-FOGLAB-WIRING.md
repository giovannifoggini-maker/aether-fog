# JARVIS / FOG LAB 5.27.3 — MorseChat Dedicated Window + Wiring Map

## MorseChat Bridge

Questa release modifica il Desktop Agent Windows alla build `1.3.0`.

- `APRI MORSECHAT` avvia **Google Chrome** in una finestra app dedicata (`--new-window --app=https://morse.halb.it/`). Se Chrome non è installato, viene usato Microsoft Edge.
- Se la finestra esiste già, JARVIS la riporta in primo piano invece di aprire un'altra scheda.
- Prima dell'invio, `morsechat_send` esegue sempre apertura/riattivazione, attende il caricamento iniziale e verifica che la finestra sia ancora quella corretta e in primo piano.
- La trasmissione usa i tasti Space temporizzati del bridge Morse e si interrompe se la finestra perde il focus.
- Se esistono più finestre MorseChat riconoscibili, l'invio viene bloccato per non trasmettere nella finestra sbagliata.
- I comandi vocali `apri la pagina Morse Chat`, `invia <testo> su MorseChat` e `invia messaggio su MorseChat` usano lo stesso ciclo di apertura/focus.

La pagina MorseChat interpreta la barra spaziatrice come tasto di trasmissione (pressione breve = punto, pressione prolungata = linea). La finestra pronta significa che il titolo della pagina è stato rilevato, la finestra è stata riportata in primo piano e ha superato il tempo minimo di avvio. Il bridge **non legge direttamente lo stato interno della sessione WebSocket né seleziona account o stanza**: se il sito richiede una scelta iniziale, completala manualmente una volta nella finestra Chrome.

Il Desktop Agent resta limitato a `127.0.0.1:18765`; non espone mouse, terminale, shell o accesso LAN. L'associazione già salvata resta valida: non viene cambiato il token in AppData, né la chiave localStorage del sito.

## Nuove funzioni FOG LAB

- **Wiring Map / Mappa cablaggi**: registra scheda/dispositivo, progetto, pin, segnale/componente, livello logico/alimentazione, direzione e note; esporta la mappa in CSV.
- **Bill of Materials**: distinta base collegata ai progetti, quantità, unità, riferimento e disponibilità.
- **Test Protocols**: criteri di accettazione, esito pianificato/superato/non superato/bloccato e osservazioni.
- Le funzioni precedenti restano: progetti, esperimenti, inventario, attrezzature, attività, Bench Log, manutenzione, diagnostica e backup.

La Wiring Map è un registro documentale per prototipi a bassissima tensione DC (per esempio 3,3 V e 5 V). Non è uno schema elettrico verificato e non va usata per lavori sulla rete elettrica o tensioni di rete.

## Dati e compatibilità

I record FOG LAB continuano a usare i record `knowledge` del workspace e il binding D1 `AETHER_DB` già esistente, con fallback locale browser. Non sono richiesti nuovi Secrets, nuove tabelle o migrazioni.

## Limiti di collaudo

I test automatici verificano contratti, avvio della finestra app in modo simulato, focus, blocco prima dell'invio quando la finestra non è pronta, flusso voce e persistenza/esportazione FOG LAB. Non è stato possibile eseguire un collaudo fisico su Windows, né verificare account, stanza o connessione WebSocket del tuo browser.
