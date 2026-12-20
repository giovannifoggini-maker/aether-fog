# JARVIS PRIME 5.26.1 — Camera ACK + CAD Hand Control

## Cosa cambia

### Conferma vocale della videocamera
- Il comando vocale di attivazione avvia la videocamera in background senza aprire il pannello Visione.
- La risposta vocale è breve: «Signore, videocamera attivata.»
- La conferma non contiene più frasi che ripetono il comando di spegnimento o la wake phrase, evitando che il riconoscimento vocale possa interpretare la risposta di Jarvis come un nuovo comando.
- L'arresto rimane esplicito: «Jarvis, spegni la camera» oppure il pulsante di arresto visibile.

### Controllo manuale di Fog CAD Lab
Con la videocamera in background già attiva, Fog CAD Lab riceve localmente soltanto i landmark normalizzati delle mani tramite l'evento `jarvis:hand-landmarks`. I fotogrammi video non vengono inoltrati al modulo CAD né inviati al server.

- **Pinza pollice-indice:** trascina il solido selezionato sul piano X/Y.
- **Palmo aperto:** ruota il solido selezionato attorno agli assi X/Y.
- **Due mani aperte:** scala uniformemente il solido selezionato.
- Il pulsante `CONTROLLO MANI` consente di mettere in pausa o riattivare il controllo.
- Quando la videocamera si spegne, il controllo gestuale viene disattivato.
- Quando Fog CAD Lab è attivo, la navigazione PRIME tramite swipe viene sospesa per evitare conflitti con la manipolazione del modello.

### Inquadratura 3D
- Il comando di centratura calcola una bounding sphere del contenuto e adatta la distanza considerando sia il campo visivo verticale sia quello orizzontale.
- L'inquadratura si aggiorna quando cambia la dimensione del viewport.
- La griglia viene allineata al limite inferiore della scena.

## Installazione
Sostituire il progetto con il contenuto dello ZIP e pubblicare un nuovo deployment su Cloudflare Pages. La videocamera richiede un contesto sicuro (HTTPS) e il consenso dell'utente nel browser.

## Verifiche
- `npm run check:js` — superato.
- `npm run check:pages` — superato; 13 asset sincronizzati.
- `npm test` — 301 test Python e 51 test Node superati.

I test automatici verificano parsing, instradamento dei landmark, trasformazioni CAD e comportamento di framing. La prova finale con la webcam e il movimento fisico della mano deve essere effettuata sul dispositivo dell'utente.
