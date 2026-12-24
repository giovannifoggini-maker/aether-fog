# JARVIS PRIME 5.29.2 — Responsive Device Suite

## Aggiornamenti

- Layout ricalibrato per desktop, notebook, tablet, smartphone e piccoli display.
- Breakpoint intermedi corretti: pannelli laterali e nucleo non forzano più una larghezza minima che causa compressione.
- Modalità landscape dedicata per telefoni e tablet con altezza ridotta.
- Safe-area support per notch, barre di sistema e dispositivi iOS.
- Aree touch più ampie, input da 16 px per evitare lo zoom automatico del browser mobile e focus visibile da tastiera.
- Dialoghi, primo avvio, impostazioni, Dev Lab e PRIME resi scorrevoli e contenuti nella viewport dinamica.
- Scanner remoto con controlli adattivi e layout orizzontale per il video.
- Viewer 3D con controlli a griglia su smartphone; budget GPU ridotto sui dispositivi compatti (antialias disattivato e pixel ratio limitato).
- Animazioni ridotte quando il sistema richiede `prefers-reduced-motion`.
- Copie `public/` sincronizzate con le sorgenti.

## Compatibilità

Progettato per browser moderni su Windows, macOS, Linux, Android e iOS/iPadOS. Le funzioni che dipendono da WebGL, Web Serial, microfono, fotocamera o permessi del browser restano soggette al supporto del dispositivo e al contesto HTTPS.

## Verifica

I controlli automatici verificano sintassi, bundle Pages, sincronizzazione delle copie e presenza delle regole responsive. La resa fisica su ogni modello di telefono/tablet non può essere certificata senza prove sui dispositivi reali.
