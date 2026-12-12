# AETHER / JARVIS 5.18.0 — OWNER PRIME PRIVATE COMMAND CENTER

## Obiettivo
Mantenere una sola pagina pubblica AETHER/JARVIS e rendere JARVIS PRIME esclusivo per il proprietario verificato `Fog user 2024 05`. Gli utenti standard continuano a usare la versione ordinaria.

## Sicurezza
- Nuove Pages Functions: `/api/owner/status`, `/api/owner/manifest`, `/api/owner/health`.
- Ogni endpoint controlla l'origine e verifica il bearer HMAC tramite `verifyOwnerSession`.
- Il manifest contenente nomi, descrizioni e azioni dei moduli viene restituito solo dopo l'autenticazione server-side.
- Il pulsante PRIME e il Command Center vengono creati dinamicamente solo dopo che `/api/owner/status` ha convalidato la sessione. I controlli manuali DEV LAB, ESP32-S3, Gmail e Google Chat sono nascosti ai profili standard e le rispettive azioni vocali vengono bloccate senza verifica proprietario.
- Se il server risponde 401/403, il frontend nasconde PRIME e demansiona la copia locale del profilo; il ruolo in localStorage da solo non autorizza nulla.
- Gmail e Google Chat mantengono i propri controlli proprietario esistenti. Il visualizzatore 3D verifica la sessione tramite `/api/owner/status` prima di mostrare la scena.

## Moduli nel catalogo privato
Il manifest distingue moduli integrati, parziali, fondamenta e pianificati. Le schede attive collegano componenti effettivamente presenti nella 5.17.5. Le funzioni non ancora implementate sono chiaramente marcate, senza pulsanti fittizi o false promesse.

## Nessun nuovo Secret
Sono riutilizzate le variabili già introdotte: `FOGLABS_OWNER_CODE`, `FOGLABS_SESSION_SECRET`, `FOGLABS_OWNER_CLAIM_SECRET`, `GOOGLE_CHAT_WEBHOOK_URL` e le eventuali variabili Gmail. Non aggiungere chiavi al repository.

## Deploy
Cloudflare Pages: root `/`, build command vuoto, output `public`, branch `main`. Conservare `functions/` alla radice. Dopo il push, effettuare login come `Fog user 2024 05`; se la sessione precedente non viene riconosciuta, riaprire PROFILO e rifare la verifica con la chiave proprietaria.

## Limite importante
Gli asset statici della pagina sono pubblici per definizione. La riservatezza viene applicata ai dati, al manifest e alle operazioni attraverso funzioni server protette; non si promette che il codice JavaScript scaricato dal browser sia segreto.
