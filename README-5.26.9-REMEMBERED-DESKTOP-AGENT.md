# JARVIS PRIME 5.26.9 — Dispositivo Desktop ricordato

## Cosa cambia

FOG DESKTOP PILOT ricorda il PC dopo la prima associazione. Il token del Desktop Agent era già salvato in `localStorage`; mancava il ripristino automatico dello stato quando JARVIS veniva riaperto o il pannello veniva riaperto.

La versione 5.26.9:

- verifica automaticamente il token salvato quando viene caricata la pagina;
- ripete la verifica quando si apre STRUMENTI / FOG DESKTOP PILOT, anche tramite i comandi vocali;
- mostra **COLLEGATO · ... · DISPOSITIVO RICORDATO** quando l'agente risponde;
- se il servizio è spento, segnala che il dispositivo è ricordato e che basta riavviare `AVVIA-AGENTE-DESKTOP.bat`;
- conserva il token anche quando il servizio è irraggiungibile e non forza un nuovo pairing;
- salva metadati non segreti del dispositivo (piattaforma, build, data del pairing e ultimo controllo);
- rimuove token e metadati soltanto quando viene premuto **SCOLLEGA**.

Il PIN temporaneo non viene memorizzato. Il servizio Desktop Agent resta limitato a `127.0.0.1:18765` e mantiene la propria allowlist di azioni: questa modifica non aggiunge controllo remoto generale.

## Come aggiornare

1. Estrai questo ZIP.
2. Aggiorna il repository GitHub con il contenuto della cartella `JARVIS-PRIME-5.26.9` e pubblica il commit sul branch collegato a Cloudflare Pages.
3. Attendi il normale deploy e ricarica Jarvis nel browser.
4. Lascia avviato il companion Windows con `AVVIA-AGENTE-DESKTOP.bat`.
5. Apri **STRUMENTI → FOG DESKTOP PILOT**. Se il browser ha ancora il token precedente, Jarvis lo verifica e mostra **DISPOSITIVO RICORDATO** senza richiedere il PIN.

Non sono richieste modifiche a Cloudflare Secrets, D1 o alla configurazione del companion 1.0.1.

## Limiti della memoria

L'associazione è conservata nel profilo del browser e nell'origine del sito Jarvis. Un altro browser/profilo, un diverso dominio o la cancellazione dei dati del sito non condividono `localStorage` e possono richiedere una nuova associazione. Per rimuoverla volontariamente usa **SCOLLEGA**.
