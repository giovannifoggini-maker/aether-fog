# JARVIS PRIME 5.30.3 — Schematik MCP Dual-Protocol Connector

## Cosa corregge

La versione 5.30.2 introdusse il proxy MCP server-side, ma adottava una sola forma di protocollo basata su sessione `2025-03-26`. Lo standard MCP è stato successivamente aggiornato: la revisione `2026-07-28` usa richieste HTTP stateless, metadati `_meta` per ogni richiesta e gli header `MCP-Protocol-Version`, `Mcp-Method` e `Mcp-Name`.

La 5.30.3 rende il proxy compatibile con entrambi i modelli:

- prova prima la discovery moderna `server/discover` con protocollo `2026-07-28`;
- legge `supportedVersions` e seleziona una versione condivisa;
- usa `tools/list` e `tools/call` stateless quando il server supporta la revisione moderna;
- se il server è legacy e risponde con un errore non riconosciuto dalla revisione moderna o non espone `server/discover`, ripiega sul classico `initialize` con `Mcp-Session-Id`;
- se il server restituisce un errore moderno riconosciuto (`UnsupportedProtocolVersionError` / `HeaderMismatch`), non nasconde il problema con un downgrade automatico;
- gestisce risposte JSON e stream SSE;
- supporta gli header parametro `x-mcp-header` dichiarati dagli schemi, con validazione e codifica dei valori;
- mantiene la allowlist dei quattro strumenti pubblici Schematik e non invia credenziali utente.

## Strumenti disponibili

Il connettore pubblico Schematik documenta questi strumenti read-only:

- `search_parts`
- `get_part`
- `search_build_guides`
- `get_build_guide`

La ricerca del catalogo, i dettagli dei componenti e le guide vengono mostrati in FOG LAB. Il connettore pubblico non crea né modifica un progetto Schematik. Per la progettazione nell'app esterna serve il login separato; il passaggio da JARVIS prepara e copia la specifica e apre l'app. Dopo aver esportato i file, importarli in FOG MICRO LAB.

## Installazione su Cloudflare Pages

1. Sostituisci i file del deployment con quelli di questo ZIP mantenendo tutte le cartelle.
2. Verifica che `functions/api/schematik.js` sia incluso nel deployment Pages.
3. Pubblica il nuovo deployment.
4. Apri **FOG LAB → FOG SCHEMATIK BUILDER**.
5. Premi **VERIFICA COLLEGAMENTO SCHEMATIK**.
6. Se la connessione risulta attiva, prova una ricerca componenti o guide.

Non servono nuovi Secret, binding o migrazioni D1. Non inserire credenziali Schematik in JARVIS: il catalogo MCP pubblico è documentato come accessibile senza login.

## Test e limiti

I test simulano entrambi i percorsi (moderno e legacy), discovery, JSON/SSE, chiamate allowlist, validazione schema, header personalizzati, rifiuto cross-origin e limiti di dimensione. L'ambiente di build non ha potuto risolvere il DNS del server MCP remoto: il collegamento live va quindi confermato dopo la pubblicazione premendo **VERIFICA COLLEGAMENTO SCHEMATIK**. Un test automatico verde non equivale a una connessione remota fisicamente verificata.

Giovanni (proprietario) e Greg (semi-proprietario) mantengono ruoli e permessi esistenti. Nessuna modifica ad autenticazione, account o D1.
