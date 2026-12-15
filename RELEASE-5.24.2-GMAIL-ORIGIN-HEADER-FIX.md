# JARVIS PRIME 5.24.2 — Gmail same-origin fix

## Causa corretta

Le richieste GET same-origin dei browser possono non includere l'header `Origin`. La precedente guardia Gmail rifiutava automaticamente questi casi con HTTP 403 `Origine non consentita`, impedendo il controllo dello stato e la lettura della posta.

## Modifica

`functions/api/gmail/_oauth.js` ora:
- verifica `Origin` quando presente;
- in sua assenza accetta `Sec-Fetch-Site: same-origin`;
- come fallback accetta un `Referer` della stessa origine;
- rifiuta le richieste prive di metadati attendibili o provenienti da altre origini.

Il messaggio del vecchio webhook Gmail è stato chiarito: è un'integrazione legacy opzionale e non indica lo stato di Gmail API OAuth.

## Deploy

Sostituire il progetto con questa release e pubblicare un nuovo deployment Cloudflare Pages. Non servono nuove variabili, nuovi database o nuove migrazioni. Lasciare invariati i binding `AETHER_DB` e `GOOGLE_DB` e i Secrets già configurati.
