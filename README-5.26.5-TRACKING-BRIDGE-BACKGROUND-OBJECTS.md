# JARVIS PRIME 5.26.5 — Tracking Bridge Fix + Background Object Analysis

## Fix errore tracking

- Risolto `postHandLandmarksToPrimeViewer is not defined`.
- Il motore Visione e il PRIME Viewer sono in script/IIFE distinti: ora condividono i landmark tramite l'evento `window` `jarvis:hand-landmarks`.
- La pagina principale conserva anche uno snapshot aggiornato dei landmark; il viewer 3D appena caricato riceve subito lo stato più recente.
- Il motore di tracking non richiama più direttamente una funzione privata appartenente a un altro scope JavaScript.

## Analisi oggetti di sfondo

- Aggiunta opzione esplicita `ANALISI OGGETTI DI SFONDO · LOCALE`.
- Comando vocale: «Jarvis, attiva analisi sfondo» per avviare il rilevamento continuo.
- Comando vocale: «Jarvis, ferma analisi sfondo» per fermare solo il rilevamento, senza spegnere la videocamera o il tracking mani.
- Comando vocale: «Jarvis, analizza lo sfondo» per una singola analisi del frame attivo.
- Rilevamento con COCO-SSD Lite eseguito sul dispositivo; le classi `person` sono escluse.
- Riquadri e percentuali sugli oggetti vengono disegnati nell'overlay; un HUD separato mostra le categorie trovate anche quando la preview è chiusa.
- L'analisi di sfondo è opt-in e non invia immagini a servizi esterni. Il pulsante separato `ANALIZZA CON IA` continua a richiedere un'azione esplicita per inviare uno snapshot ad AI Horde.
- Il rilevamento oggetti viene limitato a circa un'inferenza ogni 1,8 secondi in background per ridurre il carico sul tracciamento delle mani.

## Limiti

- COCO-SSD Lite riconosce le categorie comuni del proprio dataset, non tutti gli oggetti presenti nella scena.
- Le persone sono escluse dai risultati; non viene effettuato riconoscimento dell'identità.
- I test automatici non sostituiscono una prova fisica della webcam sul dispositivo dell'utente.

## Test

- Aggiunto test Node dedicato alla visibilità dello scope del bridge e alla pipeline di analisi dello sfondo.
