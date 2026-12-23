# JARVIS PRIME 5.29.0 — MISSION CONTROL SUITE

## Aggiunte applicate

### 1. PRIME Mission Control
- Dashboard con accesso rapido ad Aether Core, Workflow Studio, Knowledge Intelligence, Hardware Command e Intelligence Briefing.
- Le schede aprono i workspace effettivi registrati nel manifest.

### 2. FOG Workflow Studio
- Costruzione di sequenze multi-passo usando una lista chiusa di moduli registrati.
- Suggerimento AI facoltativo del piano, con validazione degli ID dei moduli consentiti.
- Salvataggio nel workspace D1 con fallback locale; apertura dei moduli e completamento manuale dei passi.
- Non esegue shell, codice arbitrario o azioni esterne autonome.

### 3. FOG Knowledge Intelligence
- Archivio con inserimento note, tag, progetto collegato, filtri per categoria e ricerca testuale.
- Collegamenti lessicali basati su parole condivise, dichiarati come euristici e non semantici.
- Dettaglio, aggiornamento tag, eliminazione ed esportazione JSON.

### 4. FOG Hardware Command
- Pannello hardware unificato con accesso a Control Room, Robotics, Micro Lab e Circuits.
- Monitor USB Serial tramite Web Serial API, su richiesta, in sola lettura.
- Rilevamento disponibilità API e porte già autorizzate; nessuna falsa indicazione di connessione.
- Non esegue flash firmware e non invia comandi alla scheda.

### 5. JARVIS Intelligence Briefing
- Raccoglie stato di `/api/owner/health`, `/api/owner/status`, archivio, task e attività locali.
- Sintesi con provider AI configurato facoltativa; report di base disponibile anche senza AI.
- Salvataggio in FOG Knowledge ed esportazione Markdown.
- Non include segreti o chiavi API.

## Voce
- Alias vocali per Workflow Studio, Hardware Command e Intelligence Briefing.
- Comandi “prepara briefing” e “crea workflow per …”.

## Limiti dichiarati
- Workflow Studio coordina passaggi e apre moduli; il completamento operativo rimane manuale.
- Web Serial dipende da browser compatibile, HTTPS/localhost, permessi e dispositivo collegato. Il monitor è esclusivamente in lettura.
- Intelligence Briefing esegue una fotografia su richiesta, non un monitoraggio continuo.
- Knowledge Intelligence usa ricerca testuale e somiglianze lessicali, non embeddings.

## Verifiche
- Controlli statici e test automatici della build 5.29.0 eseguiti nel pacchetto.
- Hardware fisico, porta seriale e deployment Cloudflare non verificati da questo ambiente.
