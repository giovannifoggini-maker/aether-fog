# Release 5.27.2 — FOG LAB UX / WORKSHOP / BENCH LOG

### UX e grafica
- Layout FOG LAB indipendente e responsive.
- Nuova gerarchia visiva, schede coerenti, filtri e pannelli con larghezza corretta.
- Fix al registro recenti: titolo e filtro restano al loro posto durante il rendering.

### Nuove funzioni
- Workshop Board per task e stati Da fare / In corso / Completato.
- Bench Log per misure numeriche, unità, strumenti, progetto e note.
- Promemoria manutenzione/calibrazione per attrezzature.
- Ricerca e filtro per tipo nel registro.
- Export CSV per task e misurazioni.

### Persistenza
- Nessuna migrazione D1 richiesta.
- Usa l'archivio workspace esistente con `meta.labType` esteso.
- Compatibile con record già presenti in 5.27.0 e 5.27.1.

### Verifiche
- 361 test Python superati.
- 61 test Node superati.
- Compilazione Python, controlli JavaScript e Pages build superati.
- Non è stato eseguito un test fisico su Windows, hardware ESP32 o strumenti di misura.
