# JARVIS PRIME 5.31.2 — FOG COMPUTER AUTOPILOT

## Cosa cambia

FOG COMPUTER PILOT introduce missioni autonome a durata limitata. Dopo una sola autorizzazione iniziale, JARVIS può ripetere cattura dello schermo, analisi visiva e input a basso rischio senza una conferma per ogni clic.

La missione ha un limite selezionabile di 10, 30 o 60 minuti e un tetto server-side assoluto di 60 minuti. È possibile interromperla dal pulsante STOP, con il comando vocale «Jarvis, fermati» quando il riconoscimento è attivo, oppure con la scorciatoia globale Windows `CTRL+ALT+F12` se il companion conferma che è stata registrata.

## Esempio: Minecraft per un'ora

1. Accedi con l'account proprietario principale Giovanni.
2. Avvia il companion Windows con `AVVIA-AGENTE-DESKTOP.bat` sullo stesso PC.
3. Apri **FOG LAB → FOG COMPUTER PILOT** e collega il browser al companion con il PIN locale, se non è già associato.
4. Pronuncia «Jarvis, gioca a Minecraft per un'ora» oppure compila il task manualmente.
5. Seleziona modalità **GAME**, target **Minecraft** e durata **60 MINUTI**.
6. Carica/seleziona un modello vision AI Horde e seleziona l'autorizzazione unica della missione. Gli screenshot saranno inviati al provider scelto per l'intera missione: prima nascondi password, codici, chat private e documenti riservati.
7. Premi **AVVIA AUTOPILOT**. Il companion verifica la sessione OWNER e poi apre Minecraft.
8. La missione può navigare menu ordinari e selezionare un mondo single-player già esistente e chiaramente riconoscibile. Per riprendere il controllo, pronuncia «Jarvis, fermati», premi STOP nel pannello o usa `CTRL+ALT+F12`.

## Ambito delle azioni

- **Desktop:** clic, testo breve, scroll e tasti di navigazione; un singolo passaggio per ciclo.
- **Minecraft:** input brevi e limitati (movimento, salto, uso/inventario e tasti numerici), soltanto se la finestra Minecraft è in primo piano. Ogni input dura al massimo 1,5 secondi e rilascia sempre i tasti.
- La missione si mette in pausa se il modello segnala rischio non basso, incertezza, richiesta di intervento o un'azione non consentita.
- Non esegue shell, PowerShell, script arbitrari, installazioni, acquisti, pagamenti, chat, invio di email/messaggi, cancellazioni, sovrascritture, modifiche account/sicurezza, credenziali o codici.
- In Minecraft non entra in Marketplace, Realms, server multiplayer o chat; non crea, rinomina o elimina mondi.

## STOP e limiti

- Pulsante **STOP · JARVIS FERMATI**: invia lo stop al companion.
- Voce: funziona quando il browser mantiene attivo il riconoscimento vocale. Se il gioco copre il browser o il riconoscimento viene sospeso, usa la scorciatoia globale.
- Windows: `CTRL+ALT+F12`. Il pannello mostra se Windows ha registrato la hotkey. Se è occupata da un altro programma, il pannello segnala che non è disponibile.
- Il companion controlla la scadenza anche lato server, interrompe input e screenshot e rilascia i tasti premuti.
- Chiusura/ricarica della pagina interrompe la missione dal browser quando il relativo evento viene consegnato; la scadenza lato companion resta comunque applicata.

## Requisiti

- Windows 10/11, desktop sbloccato e companion sullo stesso PC.
- Browser desktop aggiornato con permesso Loopback per `127.0.0.1:18765`.
- Account JARVIS OWNER verificato dal server (Giovanni). Greg semi-owner e gli account standard non possono controllare il PC.
- Companion Desktop Agent **1.5.0**.
- Provider AI Horde configurato con una chiave e un modello vision utilizzabile.
- Minecraft già installato e con sessione di gioco pronta. JARVIS non inserisce credenziali e non gestisce l'accesso a un account.

## Installazione / aggiornamento

1. Estrai questo ZIP in una nuova cartella.
2. Chiudi il vecchio companion con `CTRL+C` nella sua finestra.
3. Avvia `AVVIA-AGENTE-DESKTOP.bat` dalla nuova cartella.
4. Controlla `http://127.0.0.1:18765/health`: deve indicare build `1.5.0`.
5. Il token locale viene conservato in `%LOCALAPPDATA%\FogLabs\JARVISDesktopAgent\agent-token.txt`. Non cancellarlo e non rifare il pairing se usi lo stesso browser e dominio.
6. Sostituisci i file del sito su Cloudflare Pages con quelli aggiornati e pubblica il nuovo deployment.

## Stato delle verifiche

I test automatici validano il limite di 60 minuti, il controllo OWNER lato companion, l'avvio di Minecraft dopo l'autorizzazione, la lista dei tasti consentiti, il controllo della finestra in primo piano, lo STOP e il rilascio dei tasti. Non sono stati eseguiti test fisici sul PC dell'utente né un deployment Cloudflare da questo ambiente.
