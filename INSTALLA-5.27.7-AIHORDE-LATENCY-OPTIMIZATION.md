# INSTALLAZIONE JARVIS 5.27.7 – AI HORDE LATENCY OPTIMIZATION

Questa release ottimizza il percorso chat AI Horde per la distribuzione Cloudflare Pages.

## Aggiornamento
1. Estrai lo ZIP completo.
2. Sostituisci i file del repository GitHub con tutti i file del pacchetto, mantenendo le cartelle `functions`, `public`, `migrations`, `tests` e `scripts`.
3. Pubblica il branch collegato a Cloudflare Pages.
4. Attendi che il deployment Cloudflare risulti completato.
5. Apri JARVIS e forza il ricaricamento con `CTRL + F5`.
6. In CONNESSIONE AI verifica che AI HORDE sia il provider selezionato e che il Model ID e la API key siano già salvati nel browser che stai usando.
7. Apri le impostazioni AI → AI HORDE · FAST ROUTER e lascia attivo `AUTO WORKER POOL`.

## Modalità priorità rapidità
La nuova casella `PRIORITÀ RAPIDITÀ · RIFIUTA CODE LUNGHE` è disattivata per impostazione iniziale.
- Attivata: la richiesta usa `availability_mode: fail_fast`; se non esistono worker compatibili o la stima di attesa supera il budget disponibile, Horde può restituire rapidamente un errore `queue_unavailable`.
- Disattivata: la richiesta segue la normale coda pubblica, fino al timeout lato client.

Questa opzione cambia il compromesso tra attesa e disponibilità. Non rende più veloci i computer dei volontari e non garantisce che una risposta venga generata.

## Nessuna migrazione o agente desktop
- Nessuna migrazione D1 richiesta.
- Nessun Secret aggiuntivo.
- Nessun aggiornamento o nuovo pairing del Desktop Agent.
- Le preferenze `AUTO WORKER POOL` e `PRIORITÀ RAPIDITÀ` sono memorizzate localmente nel browser.
- La chiave AI Horde già configurata rimane nel browser del dispositivo; non viene trasferita o copiata.

## Verifica
1. Apri una nuova conversazione e invia una domanda breve.
2. Durante l'attesa, JARVIS mostra `AI HORDE · ATTESA WORKER`; quando Horde invia i commenti SSE di coda, vengono mostrati posizione e stima, che sono valori approssimativi.
3. Durante la generazione, il testo inizia a comparire progressivamente se il worker pubblica aggiornamenti.
4. Al termine, `PROVIDER METRIC` mostra il tempo al primo token (TTFT) e la durata totale. I valori vengono memorizzati localmente per l'ultima richiesta.
5. Per confrontare la modalità fail-fast, attivala e ripeti un test separato. Un errore rapido indica che in quel momento non c'era capacità compatibile entro il budget: non è un difetto del rendering.

## Limiti
AI Horde utilizza worker volontari. Modelli online, capacità, code e velocità variano continuamente. Lo streaming migliora la percezione della risposta e fornisce stato della coda, ma non elimina il tempo necessario a trovare un worker o a generare testo. Non sono state effettuate misurazioni reali sul tuo account o sul tuo deployment Cloudflare: i test inclusi sono automatici e verificano codice, contratti e build.
