# AETHER 5.13.1 — Hugging Face / WebLLM download fix

- Corretto il Content-Security-Policy sia del server desktop Windows sia di Cloudflare Pages: aggiunti gli endpoint correnti Hugging Face Xet e CDN (`cas-server`, `transfer`, CDN AWS/GCP e LFS regionali su `hf.co`). La precedente allowlist copriva alcuni vecchi host `huggingface.co`/`cas-bridge`, ma non tutti gli host usati dagli attuali redirect dei pesi.
- Aggiunto un terzo percorso di import WebLLM tramite il modulo ESM di jsDelivr, oltre a `esm.run` e `esm.sh`.
- Il catalogo WebLLM viene passato esplicitamente all'engine; i runtime WASM del catalogo vengono richiesti tramite il mirror jsDelivr del repository binario MLC invece del solo `raw.githubusercontent.com`.
- La diagnostica ora indica la fase di caricamento che fallisce e nomina gli host Hugging Face attuali.
- Aggiunti header `no-cache` per `index.html` e `sw.js`, aggiornato il parametro di versione del service worker e il manifest per ridurre il rischio che il browser riutilizzi la release precedente.

## Limiti di verifica

- Verificati localmente CSP, sincronizzazione `public/`, sintassi, contratti del codice e test automatici.
- Non è stato possibile scaricare i modelli da questa sessione né eseguire il deploy sul progetto Cloudflare dell'utente. Il download reale deve essere riprovato dopo il push e il deploy della 5.13.1; se la rete locale blocca ancora gli host esterni, il messaggio ora indica la fase interessata.
