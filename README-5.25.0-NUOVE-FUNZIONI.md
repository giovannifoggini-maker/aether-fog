# JARVIS PRIME 5.25.0 — Avvio rapido

Questa release aggiunge il controllo vocale durante la risposta, FOG WRITER BOT, FOG MORSECHAT BRIDGE e il pulsante di analisi AI nella fotocamera.

## Cloudflare

Pubblica il contenuto completo dello ZIP su GitHub (`main`) e lascia in Cloudflare Pages:
- Output directory: `public`
- Build command: vuoto
- `functions/` nella root

Non aggiungere nuovi Secrets, binding o migrazioni D1. Mantieni la configurazione Gmail e Google Chat della release precedente.

## Moduli PRIME

- **FOG WRITER BOT:** crea, modifica e archivia testi usando lo slot cloud già selezionato in AETHER.
- **FOG MORSECHAT BRIDGE:** trasmette e riceve Morse con controlli espliciti. La trasmissione diretta usa la versione Windows locale.
- **FOG VISION:** il pulsante `ANALIZZA CON IA` invia uno snapshot a AI Horde solo dopo il clic.

## Versione Windows

Per usare il ponte MorseChat, estrai lo ZIP e avvia `AVVIA-JARVIS.bat`. Mantieni aperta la finestra del server locale. In Chrome/Edge apri PRIME → FOG MORSECHAT BRIDGE e segui le istruzioni nel modulo.

## AI Horde

Non è stata aggiunta una chiave Groq o un nuovo provider. Le nuove funzioni AI usano il profilo cloud già salvato in AETHER. Se AI Horde risponde con `403 TimeoutIP`, il servizio sta rifiutando temporaneamente il traffico: la release visualizza l'errore e non tenta di aggirare il blocco.

Vedi `RELEASE-5.25.0-INTERACTIVE-VOICE-WRITER-MORSE-VISION.md` per le note complete.


## Rapporto di verifica

Consulta `TEST-REPORT-5.25.0.txt` per i test automatici e i limiti delle verifiche live.


## Release 5.25.2 — PRIME visuals
Le immagini molto elaborate sono state sostituite da icone SVG semplici e monocromatiche. Il Bridge MorseChat si trova nel gruppo SYSTEMS & DEVICES, terza scheda, dopo FOG AUDIO e FOG VISION.
