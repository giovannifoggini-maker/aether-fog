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

## FOG COMPUTER PILOT supervisionato · Desktop Agent 1.4.0 (JARVIS 5.31.1)

La build 1.4.0 aggiunge il pilotaggio locale del desktop Windows con screenshot su richiesta e input singoli approvati. Per aggiornare, chiudi il companion esistente con `CTRL+C`, avvia `AVVIA-AGENTE-DESKTOP.bat` dalla nuova cartella e verifica `/health` → build `1.4.0`. Il token in `%LOCALAPPDATA%\FogLabs\JARVISDesktopAgent\agent-token.txt` viene conservato: non cancellare la cartella e non rifare il pairing sullo stesso browser e dominio.

Il controllo è riservato all'account OWNER verificato dal server, non a Greg o ai profili standard. L'agente verifica la sessione OWNER prima di avvio, screenshot e singola azione. Il servizio resta su `127.0.0.1:18765`; non aprire porte del router. Le schermate sono acquisite soltanto su richiesta e non vengono scritte su disco. L'analisi AI invia un singolo screenshot al modello vision AI Horde soltanto dopo consenso esplicito; nascondi prima password, codici e informazioni private. Ogni azione proposta (clic, testo breve, scroll o tasto singolo) richiede approvazione separata. Il pulsante STOP IMMEDIATO arresta la sessione; la sessione scade anche dopo 8 minuti di inattività.

Per dettagli, limiti e procedura completa consulta `README-5.31.1-FOG-COMPUTER-PILOT-SUPERVISED.md`.


## FOG COMPUTER PILOT · collegamento Loopback (JARVIS PRIME 5.31.1)

Il controllo visivo del PC è disponibile in **FOG LAB → FOG COMPUTER PILOT** ed è riservato al profilo OWNER verificato dal server (Giovanni). Greg e i profili standard non possono avviare la sessione, acquisire screenshot o inviare input.

1. Estrai la release aggiornata e avvia `AVVIA-AGENTE-DESKTOP.bat` sul PC Windows da controllare.
2. Verifica `http://127.0.0.1:18765/health`: deve indicare build `1.4.0`.
3. Apri JARVIS PRIME sullo stesso PC, in HTTPS, con l'account proprietario.
4. Apri FOG LAB → FOG COMPUTER PILOT e premi **VERIFICA AGENTE LOCALE**. Il primo controllo parte soltanto dopo questo clic.
5. Se Chrome o Edge chiedono l'autorizzazione **Loopback / Rete locale**, consenti l'accesso per `jarvis-6c5.pages.dev`. Se risulta negato, riapri le impostazioni del sito e modifica il permesso.
6. Collega l'agente con il PIN una sola volta, poi avvia la sessione supervisionata.
7. Acquisisci uno screenshot su richiesta. L'immagine resta locale finché non selezioni il consenso per inviarla al modello vision AI Horde; il consenso viene consumato dopo una sola analisi.
8. Controlla la singola azione proposta e premi **APPROVA ED ESEGUI UNA SOLA AZIONE**. Puoi fermare tutto in ogni momento con **STOP IMMEDIATO**.

La prima richiesta verso `127.0.0.1` è avviata da un'azione esplicita dell'utente per rispettare il permesso Loopback dei browser moderni. Il companion non va esposto su LAN o Internet e funziona solo sul computer su cui è avviato.


## FOG COMPUTER PILOT Autopilot · Desktop Agent 1.5.1 (JARVIS PRIME 5.31.3)

La build 1.5.1 aggiunge il FOG GAME OBJECTIVE TRACKER in sola osservazione per tutti i giochi visibili e mantiene le missioni a durata limitata. La modalità tracker legge HUD, obiettivi, waypoint e progressi; non invia tasti o mouse. L’Autopilot con input resta separato e limitato a Minecraft single-player. Una sola autorizzazione iniziale copre gli snapshot inviati al modello vision AI Horde e l'esecuzione automatica delle azioni consentite: non viene richiesta conferma per ogni clic o input. La durata viene verificata dal companion e non può superare 60 minuti.

Per aggiornare, chiudi il vecchio companion con `CTRL+C`, avvia `AVVIA-AGENTE-DESKTOP.bat` dalla nuova cartella e controlla `http://127.0.0.1:18765/health`: deve indicare build `1.5.1`. Il token in `%LOCALAPPDATA%\FogLabs\JARVISDesktopAgent\agent-token.txt` viene conservato; non cancellare la cartella e non rifare il pairing sullo stesso browser e dominio.

**Avvio Minecraft:** apri FOG LAB → FOG COMPUTER PILOT, scegli modalità GAME, obiettivo e durata. Seleziona un modello vision e autorizza una volta la condivisione degli snapshot per quella missione. Premi AVVIA AUTOPILOT: il companion verifica prima la sessione OWNER e poi avvia Minecraft. La missione può navigare menu ordinari e selezionare soltanto un mondo già esistente e chiaramente visibile; non crea, rinomina o elimina mondi. La modalità GAME di questa build è limitata a Minecraft.

**Autonomia e limiti:** una volta avviata, la missione ripete cattura, analisi e input senza conferma per ogni passaggio. Le azioni desktop sono limitate a clic, testo breve, scroll e tasti di navigazione. Minecraft usa soltanto brevi input da una lista di tasti consentiti, solo quando la finestra Minecraft è in primo piano. Sono esclusi shell/PowerShell, script, installazioni, acquisti, pagamenti, invio di email o messaggi, chat, cancellazioni, sovrascritture, modifiche account/sicurezza, credenziali e codici. Quando una schermata richiede un'azione di questo tipo, la missione si mette in pausa.

**STOP:** pronuncia «Jarvis, fermati» quando il riconoscimento vocale è attivo; il pulsante STOP nel pannello invia lo stesso comando al companion. Su Windows è disponibile anche `CTRL+ALT+F12`, che interrompe la missione anche quando Minecraft è in primo piano e il browser non ha il focus. Il pannello mostra se la hotkey globale è stata registrata: se è occupata da un altro programma, usa il pulsante STOP o il comando vocale mentre JARVIS ascolta. Ogni input gioco dura al massimo 1,5 secondi e rilascia sempre i tasti.

Il controllo computer resta riservato al profilo OWNER verificato dal server (Giovanni). Greg e gli account standard non possono avviare missioni, acquisire screenshot o inviare input. Il companion resta locale su `127.0.0.1:18765`; non aprire porte del router e non esporre il servizio su LAN o Internet.
