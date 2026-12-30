# JARVIS PRIME 5.31.3 — FOG GAME OBJECTIVE TRACKER

## Novità

- Aggiunta la modalità **FOG GAME OBJECTIVE TRACKER** dentro FOG COMPUTER PILOT.
- Funziona come osservatore per qualsiasi gioco visibile sul desktop: legge gli elementi dell’HUD che indicano obiettivi, quest, waypoint, marcatori di mappa, contatori di risorse, timer e progressi.
- Mostra un pannello con obiettivo corrente, stato, percentuale soltanto se leggibile, waypoint, evidenza e suggerimento tattico non-combattimento. La descrizione del consenso e il pulsante cambiano in base alla modalità: il tracker mostra esplicitamente che è in sola osservazione e non invia input.
- Aggiunti i comandi vocali «Jarvis, attiva Game Tracker», «Jarvis, traccia gli obiettivi del gioco per 20 minuti» e «Jarvis, osserva il mio gioco».
- La modalità tracker è **sola osservazione**: l’agente locale rifiuta input di tastiera e mouse. Non segue avversari/nemici, non aggancia bersagli e non guida mirino, fuoco o attacchi.
- L’Autopilot con input resta una modalità separata, in questa build limitata a Minecraft single-player.
- Desktop Agent aggiornato alla build **1.5.1**.

## Come usarlo

1. Pubblica questa versione su Cloudflare Pages e aggiorna il companion Windows alla build 1.5.1.
2. Sul PC avvia `AVVIA-AGENTE-DESKTOP.bat` e verifica `/health`: deve mostrare `1.5.1`. Il token locale già associato viene mantenuto.
3. Accedi con l’account proprietario Giovanni; Greg non dispone del permesso Computer Pilot.
4. Apri **FOG LAB → FOG COMPUTER PILOT**.
5. Scegli **FOG GAME OBJECTIVE TRACKER · tutti i giochi, sola osservazione**. Porta in primo piano il gioco da monitorare.
6. Inserisci il tuo obiettivo, scegli durata e modello vision AI Horde; autorizza una volta la condivisione degli snapshot e avvia.
7. JARVIS aggiorna il tracker a intervalli di circa 10 secondi. Non invia input al gioco. «Jarvis, fermati», STOP nel pannello o `CTRL+ALT+F12` interrompono la sessione.

## Modalità distinte

- **Game Objective Tracker:** tutti i giochi, solo lettura/analisi dell’HUD e dei waypoint; il giocatore continua a usare tastiera e mouse personalmente.
- **Game Autopilot:** input di gioco brevi e limitati; target supportato in questa build: Minecraft single-player.

## Privacy e limiti

- Gli snapshot del desktop vengono inviati al modello vision AI Horde selezionato per la durata autorizzata. Il companion non li salva su disco.
- Lo snapshot può includere altre finestre visibili: chiudi o nascondi password, chat private, codici e documenti riservati prima dell’avvio.
- I progressi numerici sono mostrati solo se chiaramente visibili nell’interfaccia; altrimenti restano non determinati. Coordinate e direzioni non vengono inventate.
- Non è un sistema di mira automatica, target-lock o aimbot.
- Non sono stati eseguiti test su ogni gioco o PC fisico; l’accuratezza del riconoscimento dipende dalla leggibilità dell’HUD e dal modello vision.

## Verifiche automatiche

- Python: 461 test superati.
- Node.js: 174 test superati.
- Sintassi JavaScript inline e mobile: superata.
- Compilazione Python: superata.
- Cloudflare Pages: 19 asset sincronizzati e controlli superati.

Il deployment Cloudflare e la prova su un PC Windows fisico non sono stati eseguiti da questa sessione.
