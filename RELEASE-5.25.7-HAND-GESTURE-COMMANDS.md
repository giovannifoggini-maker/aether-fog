# JARVIS PRIME 5.25.7 — Comandi gestuali locali

## Novità
- Comandi con la mano opzionali nella sezione Visione locale.
- Rilevamento dei gesti derivato dagli stessi 21 landmark MediaPipe già calcolati per la mano: nessun modello o servizio aggiuntivo.
- Sei gesture con destinazioni PRIME: palmo aperto → Mission Control; pollice in alto → AI Core; segno V → Fog CAD Lab; pinza pollice-indice con altre dita rilassate → Fog Memory; indice puntato → Fog 3D Engine; pugno → Fog OS.
- Un gesto deve restare stabile per circa 0,7 secondi. Dopo l'esecuzione, è necessario rilasciare/rilassare la mano per riarmare il comando.
- Ogni comando verifica la sessione proprietario e apre soltanto un modulo PRIME. Non invia email/chat, non avvia automazioni e non controlla dispositivi.
- Elaborazione dei landmark nel browser; il flusso video non viene inviato al server. I comandi gestuali sono disattivati per impostazione predefinita.

## Uso
1. Aprire PRIME → Visione locale e avviare la videocamera.
2. Lasciare attivo il tracciamento mani.
3. Attivare **COMANDI CON LE MANI**.
4. Mostrare uno dei gesti e mantenerlo per circa 0,7 secondi.
5. Dopo l'apertura del modulo, tornare alla fotocamera e riavviare il tracking per usare un altro gesto.

## Verifiche
- Eseguire `npm test`.
- Eseguire `npm run check:js`.
- Eseguire `npm run check:pages`.
- I test automatici verificano codice, mapping, guard di autorizzazione e che il video resti locale; la precisione del riconoscimento va verificata con una webcam reale e buona illuminazione.
