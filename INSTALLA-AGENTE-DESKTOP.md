# Installazione agente desktop JARVIS

1. Su Windows installa Python 3.10 o successivo se non è già presente.
2. Estrai la cartella del progetto.
3. Doppio clic su `AVVIA-AGENTE-DESKTOP.bat`.
4. Lascia aperta la finestra: contiene il PIN temporaneo a 6 cifre.
5. In Jarvis vai in STRUMENTI → FOG DESKTOP PILOT, inserisci il PIN e premi COLLEGA AGENTE.
6. Se Chrome mostra la richiesta Loopback / Rete locale per `jarvis-6c5.pages.dev`, premi Consenti.

L'agente si arresta chiudendo la finestra o premendo CTRL+C. È accessibile soltanto sul PC stesso (127.0.0.1). Non aprire porte del router e non esporre il servizio su Internet.


## Indirizzo locale dedicato in JARVIS PRIME 5.26.8

Il companion FOG DESKTOP PILOT ascolta su `http://127.0.0.1:18765`. Jarvis lo contatta automaticamente: non devi aprire l'indirizzo per usare il modulo. Per il controllo diagnostico, mentre l'agente è avviato, puoi aprire `http://127.0.0.1:18765/health` sullo stesso PC. La porta 18765 è dedicata al companion Jarvis e non modifica il server principale AETHER (porte 8787–8792).

## Associazione ricordata (JARVIS PRIME 5.26.9)

Dopo il primo PIN, JARVIS salva il token di associazione e una piccola scheda del PC nel browser usato per il sito Jarvis. Alle successive aperture verifica automaticamente il servizio e ripristina lo stato **COLLEGATO** senza chiedere il PIN.

- Puoi chiudere e riaprire il pannello, la pagina o il browser: l'associazione resta salvata.
- Se il servizio Windows è spento, JARVIS mostra **DISPOSITIVO RICORDATO · AGENTE NON RAGGIUNGIBILE**. Avvia di nuovo `AVVIA-AGENTE-DESKTOP.bat`: non serve rifare il pairing.
- Il PIN temporaneo non viene salvato.
- Usa **SCOLLEGA** per rimuovere volontariamente l'associazione da quel browser.
- La memoria è specifica del browser/profilo e dell'indirizzo del sito. Cancellare i dati del sito, usare un altro browser/profilo o cambiare dominio può richiedere un nuovo pairing.

## MorseChat dedicato · Desktop Agent 1.3.0 (JARVIS 5.27.3)

Questa build apre `https://morse.halb.it/` come finestra app separata di Chrome (`--new-window --app=...`), con Edge come fallback. Se la finestra esiste già la riporta in primo piano. Ogni azione di invio esegue lo stesso controllo prima di inviare gli impulsi Space e si ferma se la finestra perde il focus.

Per aggiornare: chiudi il vecchio agente con `CTRL+C`, avvia `AVVIA-AGENTE-DESKTOP.bat` dalla nuova release e verifica `http://127.0.0.1:18765/health` → build `1.3.0`. Il token in `%LOCALAPPDATA%\FogLabs\JARVISDesktopAgent` non viene sostituito: non cancellare quella cartella e non scollegare il dispositivo. Non serve un nuovo pairing sullo stesso browser e dominio.

La verifica `pageReady` conferma che la finestra è stata identificata dopo l'attesa iniziale ed è in primo piano; non legge lo stato interno del WebSocket e non seleziona la stanza. Controlla in MorseChat la stanza desiderata prima di inviare.
