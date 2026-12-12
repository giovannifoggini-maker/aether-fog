# JARVIS PRIME 5.18.4 — 3D VIEWER OWNER TICKET FIX

## Risolto
- Il viewer 3D non legge più `localStorage` direttamente e non dipende dalla condivisione dello stato del profilo tra schede.
- Il Command Center richiede al server un ticket proprietario firmato, valido 120 secondi.
- Il ticket passa nel frammento URL (`#ticket=...`), non nella richiesta HTTP iniziale; viene rimosso dalla barra indirizzi all'avvio.
- Il viewer verifica il ticket tramite `POST /api/owner/viewer-ticket` prima di caricare Three.js o mostrare la scena.
- Apertura diretta senza autorizzazione mostra un messaggio chiaro e non carica la scena.
- Le risorse del viewer hanno `Cache-Control: no-store` per evitare schermate di gate obsolete.

## Secrets
Nessun nuovo Secret richiesto. Si usano `FOGLABS_OWNER_CODE` e `FOGLABS_SESSION_SECRET` già configurati.

## Test
Aggiunti test per ticket di 120 secondi, purpose binding, sessione proprietario, ticket manomesso/scaduto, passaggio da Command Center e sincronizzazione asset public.

La verifica live su Cloudflare richiede il deployment del pacchetto e l'accesso con il profilo proprietario.
