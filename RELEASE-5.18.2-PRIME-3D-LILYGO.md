# AETHER / JARVIS 5.18.2 — no Chat bot, 3D viewer repair, JARVIS Mini T-Embed base

## Google Chat
- Rimosso l'endpoint conversazionale Google Chat Bot e la relativa configurazione.
- Conservato solo il webhook in uscita per inviare messaggi e report su richiesta da AETHER/JARVIS.
- Nessuna lettura dei messaggi scritti direttamente in Google Chat.

## 3D Viewer
- Aggiunta import map Three.js: i loader e OrbitControls ora risolvono l'import `three` dei moduli ufficiali.
- Corretto il flusso vocale di apertura: evita di interpretare `window.open(..., noopener)` che restituisce null come popup bloccato.
- Il comando vocale apre il viewer nella stessa scheda dopo la verifica proprietario.
- Gli errori di sessione e WebGL vengono mostrati in modo esplicito.

## JARVIS MINI — T-Embed base
- Branding e display aggiornati a JARVIS MINI.
- Aggiunto portale di provisioning Wi-Fi al primo avvio senza credenziali incorporate nel firmware.
- Token dispositivo casuale a 256 bit generato al setup e salvato nella NVS; copiarlo nel pannello ESP32 di AETHER.
- Conservate le API locali di stato, riavvio e OTA firmato; GPIO arbitrari restano disabilitati.
- Aggiornato workflow GitHub Actions: produce un'immagine combinata full-flash `.bin` e un `.bat` di scrittura USB come artifact scaricabile.

## Verifiche e limiti
- I test JavaScript/Python e le verifiche di struttura vengono eseguiti localmente.
- Il container non dispone di PlatformIO/toolchain ESP32 e non ha accesso Internet al package index; quindi qui non è possibile compilare né dichiarare un `.bin` hardware già verificato.
- Dopo il commit su GitHub, la workflow Actions compila il firmware e pubblica l'artifact `jarvis-mini-t-embed-base`; questa compilazione remota dovrà risultare verde prima del flash.
- Il firmware T-Embed 1.1.0 usa display/encoder/LED/Wi-Fi e API di gestione. Il microfono PDM e lo speaker I2S non sono ancora implementati come endpoint vocale: il dispositivo è una console JARVIS Mini collegata, non ancora un assistente vocale standalone.
