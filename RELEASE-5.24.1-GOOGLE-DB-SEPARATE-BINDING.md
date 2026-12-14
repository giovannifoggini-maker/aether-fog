# JARVIS PRIME 5.24.1 — Binding D1 Google separato

## Correzione

Questa release separa il database delle integrazioni Google dal database generale del sito.

- `AETHER_DB` resta collegato ad `aether-prime-prod` per memoria e workspace PRIME.
- `GOOGLE_DB` va collegato ad `aether-prime` per Gmail OAuth e cronologia dei thread Google Chat.
- Gmail OAuth (`google_oauth_tokens`) e Google Chat (`google_chat_threads`) usano `GOOGLE_DB`.
- Le funzioni generali continuano a usare `AETHER_DB`.

## Configurazione Cloudflare

In Workers & Pages → `jarvis-6c5` → Settings → Bindings:

| Variable name | Database |
|---|---|
| `AETHER_DB` | `aether-prime-prod` (lasciare invariato) |
| `GOOGLE_DB` | `aether-prime` (aggiungere) |

Nel database `aether-prime` deve essere stata applicata la migrazione `migrations/0003_google_integrations.sql`.
Non cancellare né rinominare i database. Non modificare `AETHER_DB`.
Dopo aver aggiunto `GOOGLE_DB`, salvare il binding e pubblicare un nuovo deployment Pages.

## Verifica

Dopo il deploy, aprire AETHER, accedere al profilo proprietario e riprovare il collegamento Gmail. Se compare ancora un errore D1, verificare che `GOOGLE_DB` punti esattamente ad `aether-prime` e che la migrazione 0003 sia presente in quel database.
