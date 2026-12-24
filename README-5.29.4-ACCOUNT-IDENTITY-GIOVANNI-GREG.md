# JARVIS PRIME 5.29.4 — IDENTITÀ ACCOUNT VERIFICATA

## Identità associate ai ruoli server
- Proprietario principale (`owner`): **Giovanni**, **Fondatore di FogLabs**. Il nome di accesso privato resta quello già configurato in `FOGLABS_OWNER_CODE`; non viene modificato.
- Semi-proprietario (`semi_owner`): **Greg**, **Semi-proprietario**. Il login continua a essere verificato dal Secret `FOGLABS_SEMI_OWNER_PASSWORD`.
- Profili standard: mantengono il proprio nome utente e non ricevono i privilegi dei profili speciali.

## Come funziona
- La funzione server `accountIdentityFor` associa i dettagli al ruolo verificato.
- `/api/profile/register` restituisce l’identità canonica dopo avere validato il login.
- `/api/owner/status` restituisce di nuovo l’identità solo dopo avere verificato il token HMAC.
- Il badge profilo mostra Giovanni o Greg e il relativo ruolo.
- Il contesto account viene aggiunto al system prompt AI soltanto dopo la verifica server-side.
- Il contesto distingue esplicitamente Giovanni da Greg; non modifica token, ruoli, permessi, credenziali o dati degli account.

## Pubblicazione
Sostituire il contenuto del sito con questo pacchetto completo e pubblicare un nuovo deployment Cloudflare Pages. Non sono richiesti nuovi Secrets e non è richiesta una migrazione D1. Conservare tutti i Secrets correnti.

## Test
Eseguire `npm test` e `npm run check:js`. I test aggiunti controllano le identità restituite da registrazione e status per entrambi i ruoli.
