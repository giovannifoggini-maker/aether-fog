# JARVIS PRIME 5.26.3 — Persistent Camera + OK Gesture Send

## Aggiornamenti

- La videocamera diventa un servizio condiviso della pagina principale: resta attiva quando si chiude l’anteprima e quando si passa tra i moduli PRIME.
- Anche l’avvio manuale dal pulsante `AVVIA CAMERA` usa il servizio persistente; la finestra video è soltanto un’anteprima.
- Il passaggio tra modalità anteprima e background riutilizza lo stesso `MediaStream`, senza chiedere nuovamente il permesso o interrompere la sessione.
- Il loop di tracking legge il video sorgente attivo, perciò il cambio del livello di visualizzazione non interrompe i landmark.
- Il gesto OK (pollice e indice uniti, le altre tre dita estese) invia il testo presente nel campo chat dopo un mantenimento stabile di 680 ms e un riarmo dopo il rilascio. Funziona con la camera manuale e in background.
- Smoothing adattivo dei landmark: filtra i piccoli tremolii e aumenta la reattività quando la mano si muove velocemente.
- Conferma vocale della camera protetta dal riconoscimento per evitare che la voce di Jarvis venga interpretata come un nuovo comando.
- La videocamera si arresta solo con `Jarvis, ferma la camera`, con il pulsante `SPEGNI` o quando la pagina viene realmente scaricata.
- I moduli ricevono esclusivamente landmark normalizzati; nessun fotogramma video viene trasmesso al server.

## Verifiche

- 312 test Python superati.
- 52 test Node superati.
- Check JavaScript inline e moduli 3D superato.
- Build Cloudflare Pages superata (13 asset sincronizzati).
- Compilazione Python superata.

La verifica della camera fisica e della precisione del gesto richiede un test sul dispositivo/browser dell’utente.
