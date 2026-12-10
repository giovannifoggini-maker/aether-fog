# AETHER ESP32-S3 Agent

Firmware agente opzionale per associare una scheda ESP32-S3 al centro di controllo AETHER desktop.

## Funzioni

- Stato: chip, IP, RSSI Wi-Fi, heap libero, uptime e versione firmware.
- GPIO: solo pin presenti nella allowlist firmware. La allowlist è vuota per default.
- OTA: upload autenticato con token Bearer e verifica SHA-256 prima di attivare il nuovo firmware.
- Riavvio esplicito della scheda.

## Schede e profili

Il profilo PlatformIO usa `espressif32@6.12.0` e `board = lilygo-t-display-s3`, seguendo il profilo presente nel repository ufficiale LILYGO T-Embed; imposta flash 16 MB, QIO 80 MHz, USB CDC e PSRAM OPI. La documentazione LILYGO descrive inoltre il T-Embed come ESP32-S3 con display ST7789V, encoder, LED APA102, speaker e microSD. Questo agente usa solo Wi-Fi e OTA: non inizializza display, encoder, microfoni, LED o SD. Per un’altra scheda ESP32-S3 selezionare il suo esatto board id e verificare revisione e configurazione prima di flashare.

La tabella `partitions_16mb_ota.csv` riserva due slot app OTA da 3 MB. L'immagine app deve entrare nello slot. La tabella partizioni è un elemento essenziale: un firmware già compilato con un'altra tabella potrebbe non supportare OTA.

## Preparazione

1. Aprire questa cartella in PlatformIO.
2. Copiare `include/secrets.example.h` in `include/secrets.h`.
3. Inserire SSID e password Wi-Fi e un token casuale di almeno 32 caratteri. Non pubblicare `secrets.h`.
4. Compilare l'ambiente `esp32s3` con PlatformIO.
5. Per la prima installazione, collegare la scheda al PC e caricare via USB i file binari prodotti dalla build: bootloader, tabella partizioni e firmware applicativo agli offset riportati dal log di build. A seconda della versione PlatformIO i percorsi e gli offset possono variare: non indovinare gli offset.
6. In AETHER associare la scheda con il suo IPv4 LAN/VPN e lo stesso token. Poi usare LEGGI STATO.

## Sicurezza

- Il token deve essere casuale, non riutilizzato per servizi esterni e custodito in locale.
- Il firmware agente usa HTTP sulla rete privata: utilizzare una VPN attendibile tra PC e scheda quando si attraversano reti diverse. Non usare Wi-Fi pubblico e non aprire porte pubbliche sul router.
- La configurazione non abilita automaticamente output GPIO. Per abilitarne uno, verificare lo schema esatto della propria revisione e modificare `AETHER_ALLOWED_OUTPUT_PINS`; non usare pin occupati da display, audio, encoder, SD, flash/PSRAM o USB.
- GPIO può pilotare solo segnali logici a 3,3 V; non alimentare motori, relè, LED di potenza o carichi direttamente da un pin. Usare driver e protezioni elettriche adatti e verificare il circuito prima di abilitare l'uscita.
- OTA richiede una tabella con `ota_0`, `ota_1` e `otadata`. Il flash OTA interrompe temporaneamente la disponibilità della scheda.
- Il server desktop AETHER resta associato a `127.0.0.1`; non esporre la sua API su Internet.

## Limiti

Questo firmware è un agente di gestione, non il firmware completo di FogLabs OS. Mantiene le periferiche specifiche della scheda non inizializzate. Il flash USB diretto da AETHER richiede Chrome/Edge con Web Serial e file `.bin` corretti. Il progetto non include un binario precompilato: la compilazione va eseguita con PlatformIO e verificata sul modello/revisione hardware.
