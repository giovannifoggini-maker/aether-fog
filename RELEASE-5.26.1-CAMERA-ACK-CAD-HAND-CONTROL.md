# Release 5.26.1 — Camera ACK + CAD Hand Control

- Accorciata la conferma TTS di attivazione camera a «Videocamera attivata», con vocativo standard dell'assistente.
- Rimossa dalla conferma parlata la ripetizione del comando di stop.
- Aggiunta condivisione locale dei landmark della mano con i moduli PRIME.
- Integrato in Fog CAD Lab il controllo del solido selezionato tramite pinza (traslazione), palmo aperto (rotazione) e due mani aperte (scala uniforme).
- Aggiunta pausa/riattivazione esplicita del controllo mani e disattivazione quando la camera si arresta.
- Evitati conflitti tra gesture CAD e navigazione globale dei moduli PRIME.
- Migliorato il framing della scena CAD con bounding sphere, campo visivo orizzontale/verticale e riframing su resize.
- Aggiornati versioni app, service worker e manifest a 5.26.1.

Validation: JavaScript syntax check PASS; Pages build check PASS (13 synchronized assets); Python tests PASS (301); Node tests PASS (51).

Hardware limitation: gesture latency, lighting tolerance and camera behavior have not been physically tested with the user's webcam in this environment.
