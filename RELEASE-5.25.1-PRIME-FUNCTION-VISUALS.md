# JARVIS PRIME 5.25.1 — PRIME Function Visuals

## Novità
- Copertina visiva dedicata al pannello PRIME.
- Miniature nelle schede dei moduli, selezionate in base alla funzione e al gruppo.
- Illustrazioni locali per controllo vocale, Fog Writer, MorseChat Bridge e Fog Vision.
- Asset WebP ottimizzati e serviti sia da Cloudflare Pages (`public/assets/prime/`) sia dal server desktop Windows (`assets/prime/`).
- Nessun nuovo binding, Secret, database o API richiesti.

## Pubblicazione
Sostituire il repository con il contenuto dello ZIP e pubblicare su `main`, mantenendo `public` come directory di output e `functions/` nella root. Non modificare la configurazione Cloudflare esistente.

## Verifiche
Le immagini sono locali, i percorsi sono relativi al dominio corrente e il server desktop ha rotte esplicite per tutti gli asset. I test automatici e i controlli di sintassi sono descritti nel report `TEST-REPORT-5.25.1.txt`.
