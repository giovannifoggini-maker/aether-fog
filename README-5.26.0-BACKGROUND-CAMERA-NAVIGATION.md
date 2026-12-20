# JARVIS PRIME 5.26.0 — Background Camera Navigation

## Nuove funzioni

- Comando vocale esplicito: `Jarvis, attiva la camera` oppure `Jarvis, attiva la videocamera`.
- Il flusso video si avvia senza aprire il pannello Visione; il tracking delle mani viene elaborato localmente.
- Indicatore persistente `CAMERA ATTIVA` con pulsante `SPEGNI`.
- Comando vocale di arresto: `Jarvis, spegni la camera` / `Jarvis, disattiva la videocamera`.
- Scorrimento del palmo aperto a sinistra/destra per passare al modulo PRIME precedente/successivo.
- Air Pointer con la punta dell'indice; pinza pollice-indice mantenuta per selezionare un comando navigazionale evidenziato.
- In modalità background sono disabilitati i gesti statici che aprono direttamente moduli. I 14 gesti della versione precedente restano utilizzabili nel pannello Visione manuale.
- Quando la scheda/app passa in secondo piano o viene chiusa, la videocamera si arresta; non viene riattivata automaticamente.
- Il tracking usa solo i landmark locali; i fotogrammi non vengono inviati al server.

## Uso

1. Aprire Jarvis su HTTPS (Cloudflare Pages) o localhost.
2. Dare il permesso videocamera quando il browser lo richiede.
3. Dire: `Jarvis, attiva la camera`.
4. Scorrere il palmo aperto a sinistra/destra per cambiare modulo PRIME.
5. Puntare con l'indice su un controllo di navigazione e avvicinare pollice e indice per selezionarlo.
6. Dire: `Jarvis, spegni la camera` oppure premere `SPEGNI` nell'indicatore visibile.

## Privacy e limiti

La videocamera parte solo dopo il comando esplicito e il consenso del browser. Un indicatore persistente segnala l'uso della videocamera. La modalità background usa un video element discreto e non apre il pannello video. I controlli Air Pointer sono limitati a elementi di navigazione PRIME e non a pulsanti di invio/eliminazione o azioni sensibili.

Il tracking richiede un browser compatibile e una connessione HTTPS/localhost; MediaPipe può scaricare i modelli al primo utilizzo. La verifica automatica non sostituisce una prova della webcam sul dispositivo reale.

## Versione

`5.26.0`
