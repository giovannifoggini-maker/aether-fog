# JARVIS PRIME 5.27.7 – AI HORDE LATENCY OPTIMIZATION

## Obiettivo
Ridurre le attese aggiunte dall'applicazione e rendere visibile il tempo speso nella coda pubblica. Questa build è focalizzata sul provider AI Horde della versione Cloudflare Pages.

## Modifiche principali
- Il catalogo worker è letto da una Pages Function con cache edge breve e cache di sessione nel browser; non viene atteso nel percorso critico della chat.
- I prompt vengono precaricati in background e salvati in cache locale per release.
- La memoria viene attesa al massimo 160 ms prima di inviare la richiesta; l'idratazione tardiva viene unita alla cronologia, e il salvataggio aspetta la conclusione dell'idratazione per non sovrascrivere i dati.
- Chat AI Horde tramite SSE: commenti di keepalive e dati di coda mostrano stato, posizione e stima quando disponibili; il testo appare progressivamente se il worker pubblica aggiornamenti.
- Il router può inviare fino a cinque Model ID distinti della stessa famiglia. AI Horde può assegnare la richiesta a un worker che esegue uno qualsiasi dei modelli elencati.
- Il payload non richiede la restituzione di un blocco di ragionamento separato (`horde.include_reasoning=false`).
- Budget di output massimi più contenuti per AI Horde: desktop 192/384/640/896 e mobile 160/288/448/640 per RAPIDA/NORMALE/FOCUS/MASSIMA.
- La modalità opzionale `PRIORITÀ RAPIDITÀ` usa `availability_mode: fail_fast`: permette a Horde di rifiutare presto richieste senza capacità compatibile o con stima oltre il budget. È disattivata di default per non trasformare automaticamente le code in errori.
- La ripetizione automatica di una richiesta AI Horde dopo una risposta generica rimane disattivata per evitare un secondo job e una seconda attesa.
- Metriche locali: preparazione, TTFT (tempo al primo token), durata complessiva e ultimi dati di coda.

## Cosa migliora e cosa no
JARVIS elimina attese superflue nella propria UI e nel client; pool multi-modello e limiti di output possono migliorare l'accesso a worker compatibili e ridurre la quantità massima da generare. Non può rendere più veloci i worker volontari né garantire una latenza fissa. AI Horde documenta che worker, modelli e code cambiano nel tempo e che `wait_time` è una stima.

## Compatibilità
- Cloudflare Pages e Pages Functions.
- API AI Horde OpenAI-compatible `https://oai.aihorde.net/v1`.
- Nessuna migrazione D1, nessun nuovo Secret, nessuna modifica al Desktop Agent.
- Preferenze locali del browser: `jarvis.aihorde.auto-pool.v1` e `jarvis.aihorde.fast-mode.v1`.

## Collaudo
La suite verifica l'instradamento SSE, l'uso del pool fino a cinque modelli, la validazione server, il precaricamento non bloccante, i limiti di token, le metriche e la modalità fail-fast. Non sostituisce un benchmark su AI Horde: la latenza effettiva dipende dalla coda e dai worker online al momento della prova.
