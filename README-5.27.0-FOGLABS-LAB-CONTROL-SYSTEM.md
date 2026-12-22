# JARVIS PRIME 5.27.0 — FOG LAB Laboratory Control System

## Obiettivo

Questa release avvia la trasformazione di JARVIS PRIME nel centro operativo del laboratorio FogLabs. Aggiunge un workspace FOG LAB persistente e corregge l'integrazione MorseChat per l'architettura effettivamente usata dal progetto: JARVIS pubblicato su Cloudflare Pages + Desktop Agent Windows locale sulla porta `18765`.

## Novità

### FOG LAB

Nuovo modulo PRIME **FOG LAB** nel gruppo `FOGLABS WORKSHOP` con:

- registro progetti per area e stato;
- registro esperimenti e test, con ipotesi, procedura, risultato e progetto associato;
- inventario componenti con categoria, quantità, unità e posizione;
- registro attrezzature con categoria, posizione e stato;
- riepilogo dei record e attività recenti;
- backup JSON esportabile e importabile;
- esportazione dell'inventario in CSV;
- accesso rapido a CAD, circuiti, Data Lab, visualizzatore 3D, strumenti ESP32, MorseChat Bridge e Desktop Pilot;
- diagnostica non distruttiva di sessione PRIME, servizi cloud, archivio D1 e Desktop Agent. La diagnostica segnala esplicitamente che l'hardware fisico richiede un test dedicato.

I record vengono salvati come voci `knowledge` nell'archivio PRIME già esistente, usando il binding `AETHER_DB` e la migrazione `migrations/0002_prime_workspace.sql`. Non è stata aggiunta una nuova migrazione. Se D1 non è disponibile, il modulo può usare il salvataggio locale del browser; questi record locali non si sincronizzano da soli tra browser o dispositivi.

### MorseChat Bridge

Il percorso di trasmissione ora può usare il Desktop Agent associato, invece di dipendere da `/api/morsechat/*` sul server Python AETHER locale. La nuova allowlist dell'agente include:

- `morsechat_status` — verifica la presenza di una sola finestra MorseChat;
- `morsechat_send` — invio esplicitamente confermato, max 160 caratteri, WPM limitati a 5–25;
- `morsechat_stop` — richiesta di interruzione.

Il bridge riusa le protezioni già presenti in `morsechat_bridge.py`: rifiuta finestre ambigue e interrompe la trasmissione se la finestra perde il focus. La ricezione audio tramite condivisione esplicita della scheda e dell'audio resta invariata.

### Desktop Agent

- Companion Windows aggiornato alla build `1.1.0`.
- Rimane in ascolto soltanto su `127.0.0.1:18765`.
- Mantiene la cartella dati e il token locale in `%LOCALAPPDATA%\\FogLabs\\JARVISDesktopAgent\\agent-token.txt`.
- Non introduce shell arbitraria, controllo remoto generale di mouse/tastiera o esposizione LAN.

## Aggiornamento

1. Estrai lo ZIP e aggiorna il repository GitHub con il contenuto della cartella `JARVIS-PRIME-5.27.0-FOGLABS-LAB-CONTROL-SYSTEM`.
2. Mantieni i Secrets e le configurazioni Cloudflare già presenti. Non copiare file `.dev.vars` o credenziali locali nel repository.
3. Pubblica il branch collegato a Cloudflare Pages e attendi il deploy.
4. Sul PC Windows, chiudi la vecchia finestra di `AVVIA-AGENTE-DESKTOP.bat` con `CTRL+C`.
5. Estrai la nuova release sul PC e avvia il nuovo `AVVIA-AGENTE-DESKTOP.bat`. La finestra deve riportare il servizio `127.0.0.1:18765` e la build `1.1.0` quando controllata da `/health`.
6. Riapri JARVIS nello stesso browser, profilo e dominio già associati. Il token del browser e quello dell'agente sono conservati nei rispettivi archivi locali: normalmente non serve ripetere il PIN. Se la vecchia associazione è stata cancellata o il token locale non è più presente, ripeti il pairing.
7. Apri **PRIME → FOG LAB**, prova a creare un progetto e poi esegui **ESEGUI DIAGNOSTICA**.

## MorseChat: primo test

1. Apri MorseChat in una sola finestra browser dedicata.
2. Apri JARVIS → PRIME → FOG LAB → MorseChat Bridge.
3. Premi **VERIFICA FINESTRA DESKTOP**.
4. Scrivi un breve messaggio, verifica l'anteprima, seleziona la casella di conferma e premi **INVIA IN MORSECHAT**.
5. Non cambiare finestra durante la trasmissione. Il bridge si ferma se perde il focus; puoi usare **INTERROMPI INVIO**.

L'invio usa impulsi della barra spaziatrice verso la finestra dedicata identificata. Prima del test assicurati che la stanza e il destinatario siano quelli desiderati. Non vengono automatizzati login, selezione stanza o invio a contatti non selezionati.

## Requisiti e configurazione

- Nessun nuovo Secret Cloudflare richiesto.
- Nessuna nuova migrazione D1 richiesta: la funzione FOG LAB usa il workspace PRIME già presente.
- Il binding `AETHER_DB` deve continuare a puntare al database generale del workspace PRIME, non al database Google separato.
- Il browser deve mantenere i dati del sito per conservare la propria associazione Desktop Agent.
- L'agente Windows richiede Python 3.10 o successivo, come nelle release precedenti.

## Ambito dei test

La suite automatica controlla route, manifest, archiviazione, import/export, allowlist MorseChat, conferma richiesta, cancellazione e compatibilità dei file Pages. Non può certificare l'esecuzione sul PC Windows dell'utente, il comportamento della finestra Chrome/MorseChat reale, le periferiche collegate o i servizi esterni che richiedono credenziali. Per questi serve il test sul dispositivo effettivo dopo il deploy.
