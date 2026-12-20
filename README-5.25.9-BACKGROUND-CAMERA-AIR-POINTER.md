# JARVIS PRIME 5.25.9 — Background Camera & Air Pointer

## Nuove funzioni

- Comando vocale `Jarvis, attiva la camera` / `Jarvis, attiva la videocamera` avvia il tracking mani in background senza aprire il pannello Vision.
- Il tracking usa la fotocamera frontale preferita, MediaPipe Hands e un flusso ridotto (640×480 / circa 24 fps target); il rilevamento oggetti COCO viene saltato per ridurre il carico.
- L'indicatore visibile `CAMERA ATTIVA` resta in primo piano e contiene un pulsante `SPEGNI`.
- Comando vocale `Jarvis, spegni la camera` / `Jarvis, disattiva la videocamera` arresta stream e tracking.
- Un cambio scheda/minimizzazione della pagina interrompe la camera; non viene riattivata automaticamente al ritorno.
- Il palmo aperto mosso a sinistra/destra naviga rispettivamente al modulo PRIME successivo/precedente (solo moduli navigabili nella pagina corrente).
- Air Pointer: l'indice controlla un cursore sullo schermo; mantenere la pinza per circa 320 ms seleziona soltanto pulsanti/link di navigazione delle schede PRIME e il pulsante PRIME di chiusura/apertura.
- La pinza in modalità background è riservata al puntatore; in modalità Vision normale resta il gesto Fog Memory.
- La gesture che apre Fog Vision passa alla normale anteprima video. La navigazione che carica una pagina separata può interrompere lo stream, come previsto dal browser.

## Privacy e limiti

- La camera parte solo dopo il comando vocale esplicito o un'attivazione manuale; non si avvia all'apertura della pagina.
- Il flusso viene elaborato localmente; il tracking gestuale non invia fotogrammi a server.
- Il browser deve concedere il permesso fotocamera; Cloudflare Pages richiede HTTPS.
- L'indicatore rimane visibile finché lo stream è attivo. `SPEGNI`, il comando vocale di stop, il cambio di scheda e la chiusura della pagina interrompono la camera.
- Se il browser non consente l'accesso alla camera da un evento di riconoscimento vocale, usare il pulsante manuale `AVVIA CAMERA` una volta per concedere il permesso, poi ripetere il comando.

## Test

- Python: `python -m unittest discover -s tests -v`
- Node: `node --test tests/*.test.mjs`
- Build Pages: `npm run check:pages`
- Sintassi script inline: `npm run check:js`
