# JARVIS PRIME 5.24.4 — Google Chat Add-on Event Compatibility Fix

## Problema risolto

Il log Cloudflare mostrava richieste POST con User-Agent `Google-gsuiteaddons` e completamento dell'esecuzione senza eccezioni, ma Google Chat non visualizzava alcuna risposta. La configurazione in uso invia eventi nel formato Google Workspace Add-on (`event.chat.messagePayload`) e si aspetta una risposta `hostAppDataAction`. Le versioni precedenti del ricevitore interpretavano solo il formato legacy (`event.type` / `event.message`) e restituivano quindi `{}`.

## Correzione

- Riconosce `chat.messagePayload`, `chat.addedToSpacePayload` e `chat.removedFromSpacePayload`.
- Estrae messaggio e spazio dal payload Add-on.
- Restituisce la risposta nel formato ufficiale `hostAppDataAction.chatDataAction.createMessageAction.message`.
- Mantiene la compatibilità con il formato legacy delle Chat app non-add-on.
- Mantiene la verifica del bearer ID token tramite audience HTTP endpoint e l'email del service account specifico dell'app Add-on.
- Non introduce nuovi Secrets, nuove chiavi AI o nuove migrazioni D1.

## Cloudflare da mantenere

- `AETHER_DB` → `aether-prime-prod`
- `GOOGLE_DB` → `aether-prime`
- `GOOGLE_CHAT_SERVICE_ACCOUNT_EMAIL` → l'indirizzo `service-...@gcp-sa-gsuiteaddons.iam.gserviceaccount.com` mostrato nella configurazione Google Chat.
- `GOOGLE_CHAT_EVENTS_URL` → `https://jarvis-6c5.pages.dev/api/google-chat/events`
- Tutti gli altri Secrets già configurati restano invariati.

## Google Cloud

Non cambiare il tipo di app o l'impostazione di audience se la configurazione attuale sta già inviando richieste `Google-gsuiteaddons` al relativo endpoint. Lascia l'URL HTTP endpoint impostato su:

`https://jarvis-6c5.pages.dev/api/google-chat/events`

Authentication audience: `HTTP endpoint URL`.

## Deploy

Sostituire il repository con questo pacchetto, mantenendo `functions/` nella root e `public/` come directory di output Cloudflare Pages. Dopo il commit su `main`, attendere il deployment Production. Non serve eseguire nuovamente le migrazioni 0001–0004.

## Verifiche

I test unitari coprono il parser Add-on, la risposta `hostAppDataAction`, gli eventi di aggiunta allo spazio e la compatibilità legacy. La prova finale con Google Chat reale va eseguita dopo il deploy.
