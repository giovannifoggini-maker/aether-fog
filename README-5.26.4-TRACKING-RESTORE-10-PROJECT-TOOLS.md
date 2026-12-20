# JARVIS PRIME 5.26.4 — Tracking Restore + Project Engineering Studio

## Ripristino tracking

- Un solo flusso camera condiviso per home, moduli PRIME e viewer 3D integrato.
- Il tracking usa il video attivo condiviso e verifica che il frame abbia dimensioni reali prima di inferire i landmark.
- Overlay globale delle mani presente nella home e nei moduli; il disegno conserva il rapporto d'aspetto del sensore (contain) per evitare coordinate deformate sui display widescreen.
- Filtro adattivo più reattivo (`alpha=0.88`) e ciclo di inferenza a intervalli di 40 ms, limitato ai frame video nuovi.
- La chiusura dell'anteprima non arresta il tracking; l'arresto esplicito resta disponibile tramite comando o pulsante.
- Il viewer 3D riceve soltanto landmark normalizzati via `postMessage`, mai i fotogrammi della camera.

## Dieci nuovi strumenti PRIME

Tutti i moduli hanno un ID nuovo, un workspace dedicato, un'icona SVG distinta, una frase di apertura vocale e un'interfaccia operativa locale.

1. **FOG PROJECT BLUEPRINT** — brief del progetto con obiettivi, vincoli e criteri di accettazione; export Markdown e salvataggio PRIME.
2. **FOG STATE MACHINE LAB** — validazione di stati/transizioni e export Mermaid/JSON.
3. **FOG POWER BUDGET LAB** — stima teorica di potenza di picco/media, corrente, energia e autonomia da carichi e duty-cycle.
4. **FOG DATA CONTRACT STUDIO** — editor di un sottoinsieme JSON Schema, generazione payload e validazione.
5. **FOG UI PROTOTYPER** — wireframe multi-schermata navigabile ed export HTML autonomo.
6. **FOG LOCALIZATION STUDIO** — confronto dizionari JSON, chiavi mancanti/extra e copertura lingua.
7. **FOG ACCESSIBILITY AUDITOR** — controlli statici HTML selezionati; audit parziale, non certificazione WCAG.
8. **FOG SENSOR CALIBRATION LAB** — regressione lineare gain/offset, RMSE, R² e correzione valori.
9. **FOG REQUIREMENTS TRACEABILITY** — requisiti, priorità, stato, evidenze e copertura verifiche.
10. **FOG COMPATIBILITY MATRIX** — matrice browser/sistemi/dispositivi con esiti e report CSV.

Il catalogo passa da 141 a 151 moduli. Gli strumenti sono locali, senza aggiungere API esterne o dipendenze runtime a pagamento. Le funzioni di salvataggio PRIME usano il percorso D1 già disponibile; ciascun export locale si attiva solo quando l'utente lo richiede.

## Verifiche

- 319 test Python/unitari superati.
- 54 test Node superati.
- `npm run check:js` superato.
- `npm run check:pages` superato: asset root/public sincronizzati e build Pages verificata.
- Nessuna prova fisica della webcam è stata eseguita nell'ambiente di build: il tracking va confermato sul dispositivo con il browser e la fotocamera effettivi.
