# JARVIS PRIME 5.25.6 — Vision Tracking Fix

## Correzioni
- Sostituito il CDN bundle `+esm` con l'ESM ufficiale MediaPipe `vision_bundle.mjs`.
- Allineato il caricamento WASM con il pacchetto MediaPipe 1.4.0, usando il resolver esplicito documentato.
- Separato il caricamento COCO-SSD dal flusso di tracking: il riconoscimento oggetti non blocca più mani e corpo.
- Avvio del tracking non appena sono pronti i modelli selezionati.
- Inferenza eseguita solo quando arriva un nuovo fotogramma video, con timestamp monotono.

## Verifiche automatiche
- Python unit tests: 275 passed.
- Node tests: 34 passed.
- JavaScript inline syntax: OK.
- Cloudflare Pages asset synchronization/build contract: OK.
- Python compile checks: OK.

## Limite dei test
Il test della videocamera reale dipende da browser, dispositivo, permessi, connessione CDN e disponibilità del modello. Non è stato possibile verificarlo su una webcam fisica in questo ambiente; la conferma finale va eseguita sul dispositivo di destinazione.
