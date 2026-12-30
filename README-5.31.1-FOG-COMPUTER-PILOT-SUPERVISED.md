# JARVIS PRIME 5.31.1 — FOG COMPUTER PILOT (SUPERVISED)

## Obiettivo

Aggiunge a FOG LAB un copilota visivo locale per Windows, ispirato all'esperienza di computer-use: l'utente descrive un'attività, JARVIS osserva uno screenshot acquisito su richiesta, propone un singolo passaggio e attende l'approvazione esplicita prima di inviare un input al PC.

Non è un clone di Skydive e non esegue lavoro autonomo in background. È un flusso supervisionato, locale e a singolo passaggio.

## Funzioni

- Companion Windows locale aggiornato a **Desktop Agent 1.4.0**.
- Sessione computer avviata esplicitamente e con scadenza dopo 8 minuti di inattività.
- Screenshot del desktop primario acquisito esclusivamente su richiesta, in memoria e mai salvato su disco dal companion.
- Anteprima locale prima di qualsiasi condivisione online.
- Analisi AI vision tramite slot AI Horde configurato dall'utente, soltanto dopo consenso per quello specifico screenshot.
- Una proposta per volta: clic singolo, inserimento di testo breve, scroll o singolo tasto di navigazione.
- Ogni azione deve essere esaminata e approvata con il pulsante **APPROVA ED ESEGUI UNA SOLA AZIONE**.
- Dopo l'azione, il browser acquisisce un nuovo screenshot locale; non lo invia nuovamente senza un altro consenso.
- Pulsante **STOP IMMEDIATO** disponibile nel workspace.
- Comando vocale supportato: «Jarvis, controlla il mio computer per [obiettivo]».

## Sicurezza e privacy

- Il companion ascolta soltanto su `127.0.0.1:18765`; non espone una porta sulla LAN o su Internet.
- Il controllo Computer Pilot è riservato al profilo **OWNER** (Giovanni). Greg e i profili standard non possono avviare sessioni, acquisire screenshot o inviare input.
- Il browser passa il token OWNER al companion; il companion verifica il token direttamente contro `/api/owner/status` sul dominio JARVIS prima di ogni avvio, screenshot e azione. Non si fida del solo ruolo indicato dal browser.
- I redirect durante la verifica OWNER sono rifiutati per evitare di inoltrare un bearer token a un altro host.
- Il pairing locale del companion continua a essere richiesto e memorizzato nel browser.
- STOP è disponibile al browser locale già associato anche se la sessione OWNER è scaduta.
- Nessun flusso video continuo, nessuna registrazione audio, nessuna cattura in background e nessuna memorizzazione su disco degli screenshot.
- L'invio allo slot AI Horde è separato dalla cattura locale ed è bloccato senza un nuovo consenso esplicito. Il consenso viene consumato all'inizio dell'analisi e azzerato a ogni nuova cattura; anche una nuova schermata invalida la proposta d'azione precedente. Prima di consentire l'analisi, chiudi o nascondi password, codici, chat, documenti o altri dati privati.
- Nessuna shell, PowerShell, script arbitrario, esplorazione automatica dei file, installazione software o sequenza di azioni senza approvazione.
- Il modello è istruito a non proporre invii di messaggi/email, acquisti, cancellazioni, sovrascritture, modifiche account/sicurezza, installazioni o distribuzione di codice. In quei casi deve chiedere all'utente di intervenire personalmente.

## Requisiti

1. Windows 10/11 con sessione desktop sbloccata.
2. Python 3.10 o successivo.
3. Companion locale avviato sullo stesso PC che si desidera pilotare.
4. Browser sullo stesso PC e sito JARVIS aperto in HTTPS. Al primo collegamento premi **VERIFICA AGENTE LOCALE** o **COLLEGA AGENTE** e consenti a JARVIS l'accesso **Loopback / Rete locale** quando il browser lo chiede. Il primo controllo non parte automaticamente al caricamento della pagina.
5. Account OWNER valido su JARVIS e companion associato tramite PIN.
6. Per l'analisi visiva AI: slot AI Horde configurato e modello vision disponibile. Ogni singolo screenshot richiede un consenso separato prima dell'invio. Senza AI Horde, la cattura locale resta utilizzabile per la sola osservazione manuale.

Da telefono, `127.0.0.1` indica il telefono stesso, non il PC: aprire il workspace dal telefono non consente di controllare il PC remoto.

## Aggiornamento

1. Sostituisci i file del progetto con questo pacchetto e pubblica su Cloudflare Pages.
2. Sul PC, chiudi il vecchio companion con `CTRL+C`.
3. Avvia `AVVIA-AGENTE-DESKTOP.bat` dalla nuova cartella.
4. Verifica `http://127.0.0.1:18765/health`: deve indicare build `1.4.0`.
5. Il token locale persistente resta in `%LOCALAPPDATA%\FogLabs\JARVISDesktopAgent\agent-token.txt`; non cancellare la cartella e non serve rifare il pairing sullo stesso browser/dominio.
6. In JARVIS apri **FOG LAB → FOG COMPUTER PILOT**, verifica l'agente e avvia una sessione supervisionata.

## Limiti

- Windows only; non è un agente remoto Internet e non controlla un PC da un altro dispositivo.
- Screenshot limitato al display primario, ridotto al massimo a 1280×720.
- Azioni permesse limitate a clic singolo, testo fino a 250 caratteri, scroll e tasti di navigazione; non ci sono gesture multi-touch o macro.
- L'analisi vision dipende da provider e modello configurati e può sbagliare: verifica sempre schermata, testo e coordinate prima di approvare.
- L'approvazione manuale non sostituisce la tua verifica del risultato sul PC.

## Verifiche automatiche

La suite include test per scadenza sessione, conferma esplicita, stop d'emergenza, protezione OWNER server-side, screenshot on-demand, assenza di shell e consenso per l'analisi vision. Le prove automatiche non equivalgono a una prova fisica su ogni PC Windows.


## Stato della build 5.31.1

- Companion Windows: build `1.4.0`.
- Verifiche automatiche: 451 test Python e 169 test Node superati.
- Sintassi JavaScript/Python e controllo Pages superati; 19 asset pubblici sincronizzati.
- Il primo accesso Loopback viene avviato soltanto da un pulsante esplicito, in modo da permettere al browser di mostrare la richiesta di autorizzazione.
- Il consenso allo screenshot AI è monouso e viene azzerato a ogni nuova cattura.
- Non è stata eseguita una prova fisica Windows né un deployment Cloudflare in questa sessione.

Vedi `TEST-REPORT-5.31.1-COMPUTER-PILOT.txt` per il rapporto sintetico.
