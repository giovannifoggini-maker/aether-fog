# AETHER / JARVIS 5.17.5 — Attivazione WebGPU esclusivamente manuale

## Modifica richiesta

Il motore WebGPU del browser non deve partire durante l'attivazione del microfono, la conversazione o un comando di ricerca web. Il download dei pesi del modello può occupare banda, memoria e GPU e interferire con il riconoscimento vocale.

## Comportamento aggiornato

- L'attivazione di JARVIS apre il microfono senza precaricare WebLLM.
- `avvia ricerca` esegue soltanto la ricerca web; non inizializza WebGPU.
- Se WebGPU è selezionato ma non è stato caricato manualmente, JARVIS non avvia il download durante una richiesta: informa l'utente e conserva in pagina le fonti della ricerca già trovate.
- WebGPU viene scaricato/caricato soltanto premendo esplicitamente `SCARICA / CARICA IA LOCALE` in CONNESSIONE AI.
- Il pulsante `TEST RISPOSTA IA` testa il modello solo se è già caricato; non avvia un download.
- Se il runtime perde il modello durante una conversazione, JARVIS non effettua un reload silenzioso: chiede un riavvio manuale dal pannello.
- I provider cloud configurati, incluso AI Horde, continuano a funzionare senza inizializzare WebGPU.

## Verifiche

Aggiunti test di regressione per l'assenza di prewarm, il gate di attivazione manuale, il test non invasivo e la conservazione delle fonti di ricerca.
