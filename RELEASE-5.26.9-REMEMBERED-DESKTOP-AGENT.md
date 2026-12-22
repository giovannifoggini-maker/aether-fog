# Release 5.26.9 — Remembered Desktop Agent

- Aggiunto ripristino automatico dell'associazione locale al caricamento dell'app.
- Aggiunto controllo automatico all'apertura del pannello STRUMENTI e FOG DESKTOP PILOT.
- Separati gli stati "nessun dispositivo associato", "dispositivo ricordato ma agente non raggiungibile" e "collegato".
- Il token esistente resta conservato anche se il servizio locale è temporaneamente offline.
- Aggiunta memoria dei metadati non segreti del PC e cancellazione esplicita tramite SCOLLEGA.
- Incrementata la versione applicazione/cache a 5.26.9.

Nessuna modifica al protocollo del companion: Desktop Agent resta alla build 1.0.1, usa `127.0.0.1:18765` e mantiene il PIN di primo pairing e la lista limitata delle azioni.
