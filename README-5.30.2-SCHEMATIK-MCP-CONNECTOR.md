# JARVIS PRIME 5.30.2 — Schematik MCP Connector

## Correzione del collegamento

La 5.30.1 preparava il prompt e apriva l’app Schematik, ma non interrogava il connettore MCP. Questa versione aggiunge una connessione server-side al server MCP pubblico ufficiale di Schematik.

### Funzioni ora collegate

- **VERIFICA COLLEGAMENTO SCHEMATIK** apre una sessione MCP e legge l’elenco degli strumenti disponibili.
- **CERCA NEL CATALOGO SCHEMATIK** usa `search_parts` per cercare schede, sensori, display e componenti.
- La stessa ricerca usa `search_build_guides` per recuperare guide pubbliche, eventualmente filtrate per piattaforma.
- Sono consentite anche le chiamate read-only `get_part` e `get_build_guide` tramite il proxy.
- Il pulsante **COPIA SPECIFICA E APRI SCHEMATIK** copia il prompt tecnico e apre l’app ufficiale nella stessa azione utente.

## Cosa non può fare il connettore

Il server MCP pubblico ufficiale è documentato come **read-only**, senza login. Permette di cercare parti, recuperare pinout e leggere guide; non offre un comando per creare o modificare un nuovo progetto Schematik. La generazione del progetto richiede quindi il login separato nell’app Schematik. JARVIS non riceve né memorizza le credenziali Schematik e non collega gli account Giovanni/Greg all’account esterno.

Dopo aver generato il progetto nell’app ufficiale, esporta i file sorgente o lo ZIP e usa **IMPORTA IN FOG MICRO LAB** per continuare il lavoro in JARVIS.

## Installazione

1. Sostituisci i file del deployment con quelli di questo ZIP mantenendo la struttura delle cartelle.
2. Verifica che `functions/api/schematik.js` venga pubblicato come Pages Function insieme agli altri endpoint `/api/*`.
3. Pubblica il deployment su Cloudflare Pages.
4. Apri **FOG LAB → FOG SCHEMATIK BUILDER** e premi **VERIFICA COLLEGAMENTO SCHEMATIK**.
5. Se viene mostrato `COLLEGAMENTO MCP ATTIVO`, prova la ricerca componenti o guide.

Non servono Secret, binding o migrazioni D1. Il proxy accetta esclusivamente i quattro strumenti pubblici read-only previsti, limita dimensione delle richieste/risposte e rifiuta chiamate browser cross-origin.

## Verifiche e limiti di test

La suite automatizzata include risposte MCP JSON e SSE simulate, gestione sessione, allowlist degli strumenti, validazione schema, rifiuto cross-origin e dimensioni massime. Il server MCP non è stato raggiunto con una richiesta live dall’ambiente di build: il collegamento effettivo va verificato dopo il deployment tramite il pulsante nell’interfaccia.

Giovanni (proprietario) e Greg (semi-proprietario) mantengono ruoli e permessi esistenti. Non sono state modificate autenticazione o autorizzazioni.
