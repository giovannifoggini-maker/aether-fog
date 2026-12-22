# JARVIS PRIME 5.27.2 — FOG LAB UX & WORKSHOP

## Obiettivo

La release 5.27.2 rende FOG LAB una sezione laboratorio più leggibile e utilizzabile, mantenendola separata da JARVIS PRIME.

## Modifiche principali

- Nuovo stile dedicato FOG LAB: palette verde tecnica, pannelli gerarchici, bordi e spaziature uniformi, griglie responsive, controlli con larghezza coerente e gestione delle stringhe lunghe.
- Corretto il registro recenti: il contenitore dinamico non coincide più con il pannello che contiene il titolo; ricerca e filtri non cancellano l'intestazione.
- Nuova Workshop Board con attività in Da fare / In corso / Completato e aggiornamento persistente dello stato.
- Nuovo Bench Log per registrare misurazioni numeriche con unità, strumento, progetto associato, data e note.
- Promemoria di manutenzione e calibrazione per le attrezzature con data del prossimo controllo o stato Da verificare / Fuori servizio.
- Ricerca del registro e filtro per tipologia.
- Esportazione CSV separata per inventario, misurazioni e attività, oltre al backup JSON generale.
- Normalizzazione dei titoli D1 storici per evitare di mostrare due volte la categoria nel titolo.
- Cache-busting del workspace aggiornato a `prime-workspace.js?v=5272`.

## Persistenza e compatibilità

I record continuano a usare `kind: knowledge` nell'archivio PRIME già esistente, con `meta.labType` per la categoria FOG LAB. Questo mantiene compatibilità con i record 5.27.0/5.27.1 e non richiede una nuova migrazione D1.

Se D1 non è disponibile, il modulo usa la copia locale del browser già prevista nelle release precedenti. I dati salvati solo nel browser non sono automaticamente sincronizzati tra dispositivi.

## Limiti dichiarati

- La sezione manutenzione è un registro/promemoria, non legge automaticamente gli strumenti fisici.
- Le misurazioni sono inserite dall'utente; non vengono acquisite automaticamente da multimetri, oscilloscopi o sensori.
- Il Workshop Board gestisce task e stato, ma non esegue automazioni hardware.
- La diagnostica hardware resta esplicitamente "NON TESTATO" finché non viene collegata e provata la specifica periferica.

## File aggiornati

- `prime-workspace.js` e `public/prime-workspace.js`
- `index.html` e `public/index.html`
- `manifest.webmanifest` e `public/manifest.webmanifest`
- `sw.js` e `public/sw.js`
- regressione `tests/test_5271_foglab_standalone.py`
- regressione cache-busting `tests/test_5201_workspace_button_registry.py`

## Release

Versione applicazione: `5.27.2`.
