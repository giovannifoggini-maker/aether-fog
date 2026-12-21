# JARVIS PRIME 5.26.7 — FOG DESKTOP PILOT

## Cosa aggiunge

- Companion Windows locale `desktop_agent.py`, in ascolto soltanto su `127.0.0.1:8765`.
- PIN temporaneo a 6 cifre, mostrato nella finestra del servizio, e token di associazione persistente per il browser personale.
- CORS ristretto a `https://jarvis-6c5.pages.dev` e alle origini locali Jarvis; nessun wildcard.
- Consenso Loopback Network Access richiesto dal browser tramite un clic esplicito.
- Azioni per aprire un insieme definito di applicazioni, URL HTTP/HTTPS, Google Calendar, Google Meet, cartelle utente note e tasti multimediali.
- Preparazione di una bozza evento Google Calendar precompilata con titolo, orari e indirizzi e-mail.
- Il pulsante di preparazione chiede conferma; gli inviti non vengono inviati automaticamente. L'utente deve verificare i partecipanti, aggiungere Google Meet e premere Salva in Calendar.

## Avvio

1. Estrai il progetto su Windows con Python 3.10 o successivo installato.
2. Esegui `AVVIA-AGENTE-DESKTOP.bat` e lascia aperta la finestra.
3. Nella finestra compare il PIN a 6 cifre, valido 15 minuti.
4. Apri Jarvis su `https://jarvis-6c5.pages.dev/`, poi STRUMENTI → FOG DESKTOP PILOT.
5. Inserisci il PIN e premi COLLEGA AGENTE. Quando Chrome chiede l'accesso a rete locale/loopback per Jarvis, consenti.
6. Dopo l'associazione il token viene conservato nel localStorage di questo browser; non condividere il profilo browser o il token.

## Comandi vocali

- «Jarvis, apri Chrome»
- «Jarvis, apri FOG DESKTOP PILOT»
- «Jarvis, prepara un Meet con Michele e Lorenzo» — apre la sezione riunione; completa le email e gli orari, poi premi APri BOZZA.

## Limiti intenzionali della prima versione

- Non è un controllo remoto completo del desktop: non esegue shell, PowerShell, script, click arbitrari o input di testo a distanza.
- Non risolve i nomi dei contatti in indirizzi e-mail: inserisci gli indirizzi corretti.
- La bozza Calendar non crea né invia l'invito da sola. Per creare automaticamente l'evento e la conferenza Meet servirà in una fase successiva OAuth Google Calendar con scope dedicati e un consenso separato.
- Nessuna porta viene esposta sulla LAN o su Internet; non configurare port forwarding.
- Il token locale è salvato in `%LOCALAPPDATA%\FogLabs\JARVISDesktopAgent\agent-token.txt`. Proteggi l'accesso al tuo account Windows.

## Verifiche

- Test unitari del PIN, validazione e-mail, date, durata, URL e conferma delle azioni.
- Sintassi Python/JavaScript e build Pages.
- Non è stata eseguita una prova fisica su una macchina Windows dell'utente né una creazione Meet reale.
