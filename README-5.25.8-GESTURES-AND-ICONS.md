# JARVIS PRIME 5.25.8 — 14 gesture e icone PRIME dedicate

## Novità

- Estesa la libreria gesture da 6 a 14 forme riconosciute tramite gli stessi landmark MediaPipe.
- Nuove gesture: tre dita, quattro dita con pollice ripiegato, shaka, corna, pollice in basso, solo anulare, solo mignolo e lettera L.
- Ogni gesture apre esclusivamente il modulo PRIME indicato nella mappa; l'accesso OWNER viene verificato prima dell'apertura.
- I comandi gestuali restano opt-in, richiedono una posa stabile e il rilascio/ritorno neutro per essere riarmati.
- Generata una SVG dedicata per ciascuno dei 141 moduli PRIME presenti nel manifest, mantenendo lo stile lineare metallico/ambra.
- Il renderer PRIME ora seleziona l'icona direttamente tramite ID modulo, senza riciclare l'icona generica del gruppo.

## Gesti disponibili

| Gesto | Modulo aperto |
|---|---|
| Palmo aperto | PRIME Mission Control |
| Pollice in alto | AI Core |
| Segno V | Fog CAD Lab |
| Pinza pollice-indice | Fog Memory |
| Indice puntato | Fog 3D Engine |
| Pugno chiuso | Fog OS |
| Tre dita | Agent Orchestrator |
| Quattro dita, pollice chiuso | Fog Vision |
| Pollice + mignolo | FogLabs Communications |
| Corna | MorseChat Bridge |
| Pollice in basso | Fog Data Lab |
| Solo anulare | Fog Audio |
| Solo mignolo | Fog Mail Assistant |
| Lettera L | Fog Scan Lab |

## Note tecniche

Il tracciamento continua a usare MediaPipe locale già presente nella 5.25.6. I gesti non inviano video, non inviano email/chat e non comandano dispositivi. Tutti i moduli restano soggetti alla verifica OWNER lato server. Le SVG sono in `public/assets/prime/icons/modules/` e sono duplicate in `assets/prime/icons/modules/` per il progetto locale.
