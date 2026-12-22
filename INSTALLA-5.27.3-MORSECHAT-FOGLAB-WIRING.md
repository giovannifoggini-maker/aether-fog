# Installazione JARVIS 5.27.3

## A. Pubblica il sito

1. Estrai lo ZIP completo.
2. Aggiorna il repository GitHub con **tutti** i contenuti della cartella della release, mantenendo la struttura delle cartelle.
3. Pubblica il branch collegato a Cloudflare Pages.
4. Quando il deploy è terminato, apri JARVIS e premi `CTRL + F5`.

## B. Aggiorna il Desktop Agent Windows (necessario per MorseChat)

1. Nella vecchia finestra nera dell'agente premi `CTRL + C` per arrestarlo.
2. Dalla nuova release usa i file aggiornati `desktop_agent.py`, `morsechat_bridge.py` e `AVVIA-AGENTE-DESKTOP.bat`.
3. Avvia il nuovo `AVVIA-AGENTE-DESKTOP.bat` e lascia aperta la finestra.
4. Apri `http://127.0.0.1:18765/health`: deve mostrare `"build": "1.3.0"`.
5. Non cancellare la cartella `%LOCALAPPDATA%\FogLabs\JARVISDesktopAgent` e non premere SCOLLEGA: il token del dispositivo precedente viene riutilizzato. Con lo stesso browser e lo stesso dominio non serve un nuovo PIN.

Se Windows mostra una richiesta di accesso alla rete locale/loopback per `jarvis-6c5.pages.dev`, consenti l'accesso. L'agente resta raggiungibile soltanto dal PC locale su `127.0.0.1:18765`.

## C. Prova MorseChat

1. In JARVIS verifica che **FOG DESKTOP PILOT** risulti collegato.
2. Di': **«Jarvis, apri la pagina Morse Chat»**. Deve comparire una finestra Chrome app dedicata con `morse.halb.it`. Se Chrome non è installato, la build usa Edge.
3. Nella pagina controlla l'account e l'eventuale stanza/room desiderata. Se la pagina chiede una scelta iniziale, completala manualmente.
4. Di': **«Jarvis, invia CIAO su MorseChat»**. Prima dell'invio JARVIS riporta automaticamente la finestra MorseChat in primo piano e verifica di averla identificata.
5. In alternativa prepara il testo nel pannello FOG MORSECHAT BRIDGE e di': **«Jarvis, invia messaggio su MorseChat»**.

Tieni una sola finestra MorseChat aperta: se il bridge rileva duplicati blocca l'invio per evitare di scrivere nella finestra sbagliata. Se Windows non concede il focus, clicca una volta la finestra Chrome e riprova.

## D. Prova FOG LAB

Apri la categoria **FOG LAB** accanto a JARVIS PRIME. In **WIRING MAP** registra una mappatura di test a bassissima tensione DC; poi usa **ESPORTA MAPPA CABLAGGI CSV**. La mappa è un registro, non una verifica elettrica automatica.

Non servono nuovi database, Secrets o migrazioni D1. I record FOG LAB esistenti vengono mantenuti.
