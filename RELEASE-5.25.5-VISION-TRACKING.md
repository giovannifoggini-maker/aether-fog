# JARVIS PRIME 5.25.5 — Vision Hand & Body Tracking

## Nuova funzione
- Aggiunti tracciamento mani (fino a due mani, 21 landmark per mano) e tracciamento del corpo (33 landmark) nella finestra Visione locale.
- Landmark e connessioni sono disegnati sopra il video della fotocamera esistente.
- Interruttori indipendenti per mani e corpo, attivi per impostazione iniziale.
- Inference nel browser tramite MediaPipe Tasks Vision, con GPU e fallback CPU.
- I frame video non vengono inviati in automatico. Restano separati i controlli già esistenti di analisi AI esplicita.
- Lo stop della fotocamera arresta il flusso e pulisce i landmark.

## Requisiti
- Browser moderno con accesso alla fotocamera.
- HTTPS o localhost.
- Connessione Internet al primo utilizzo per scaricare runtime e modelli MediaPipe; l'elaborazione dei frame avviene sul dispositivo.

## Verifiche
- `npm run check:js`
- `npm run check:pages`
- `python -m unittest tests.test_5255_vision_tracking`
- `npm test`

Il generatore di modelli STL per veicoli militari/armi non è incluso. Le funzioni di CAD non coinvolte restano invariate.
