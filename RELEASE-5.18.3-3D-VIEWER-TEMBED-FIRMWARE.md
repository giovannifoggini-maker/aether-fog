# AETHER / JARVIS 5.18.3 — 3D viewer, moduli PRIME e JARVIS Mini T-Embed base

## JARVIS PRIME / visualizzatore 3D
- Aggiunta import map Three.js per risolvere gli import `three` interni agli addons.
- Navigazione vocale al viewer tramite la stessa scheda dopo la verifica della sessione proprietario.
- Il viewer continua a verificare la sessione proprietario lato API e mostra errori distinti per sessione e WebGL.
- Il catalogo etichetta chiaramente i moduli completi, parziali, in fondazione e pianificati; i moduli non implementati non vengono presentati come funzionanti.

## Google Chat
- Nessun bot conversazionale Google Chat: gli endpoint di lettura/ricezione messaggi sono assenti.
- Rimane solo il webhook in uscita per inviare report e messaggi richiesti esplicitamente dall'app.

## JARVIS MINI — LILYGO T-Embed base
- Firmware preimpostato per T-Embed base senza CC1101, con display 320×170, encoder, sette LED APA102 e connessione Wi-Fi.
- Provisioning al primo avvio: AP protetto con password casuale, configurazione da telefono su `http://192.168.4.1`, token dispositivo casuale a 256 bit salvato in NVS.
- Menu encoder completato e pulsante debounced; pressione lunga su Rete ripristina la configurazione Wi-Fi, pressione lunga su LED torna alla Home. Pulsante di copia token con fallback manuale per browser senza Clipboard API.
- API di stato, riavvio e OTA mantengono autenticazione Bearer e verifica SHA-256; GPIO arbitrari restano disabilitati.
- GitHub Actions compila un'immagine combinata full-flash `.bin` e aggiunge un `.bat` per flash USB all'artifact `jarvis-mini-t-embed-base`.

## Limiti verificati
- Test JavaScript/Python e struttura Pages eseguibili localmente.
- In questo ambiente non sono presenti PlatformIO/toolchain ESP32 e non è possibile raggiungere il package index: il firmware non è stato compilato qui e non viene distribuito un `.bin` fittizio.
- La compilazione binaria reale avviene nella workflow GitHub Actions dopo il push; occorre attendere il risultato verde prima di flashare.
- Il firmware attuale non implementa ancora pipeline microfono PDM / speaker I2S, wake word o AI standalone: è una console collegata JARVIS Mini, con provisioning, display, encoder, LED e API di gestione.
