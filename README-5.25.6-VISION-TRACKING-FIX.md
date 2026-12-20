# JARVIS PRIME 5.25.6 — Fix tracciamento mani e corpo

Questa versione corregge il modulo Vision Tracking della 5.25.5.

1. Usa il bundle ESM ufficiale di MediaPipe Tasks Vision (`vision_bundle.mjs`) invece del bundle CDN generico `+esm`.
2. Mantiene i file WASM della stessa versione del pacchetto e passa il `WasmFileset` al task, come previsto dalla guida ufficiale.
3. Avvia il caricamento dei modelli mani/corpo prima del rilevatore oggetti.
4. Carica COCO-SSD in background: un errore o un download lento del rilevatore oggetti non blocca più lo scheletro.
5. Esegue il rilevamento una volta per fotogramma video disponibile, limitando elaborazioni ripetute dello stesso frame.

**Uso:** apri VISIONE LOCALE, abilita TRACCIAMENTO MANI e/o TRACCIAMENTO CORPO, premi AVVIA CAMERA e attendi il messaggio LIVE · TRACKING LOCALE. Serve HTTPS/localhost e l'accesso alla fotocamera. Il primo avvio richiede Internet per scaricare bundle/WASM e modelli.

La videocamera resta elaborata localmente; l'invio a un servizio AI rimane un'azione separata e manuale.
