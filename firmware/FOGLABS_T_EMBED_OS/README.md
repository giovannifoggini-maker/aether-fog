# FogLabs OS — LILYGO T-Embed (safe dashboard build)

Firmware originale FogLabs per il **LILYGO T-Embed base (senza CC1101)**. Non è un rebranding o un fork del firmware Bruce. Non incorpora funzioni offensive, operazioni radio, automazioni USB-HID o comandi GPIO arbitrari.

## Schermata e controlli

- Schermata ST7789V 1.9-inch, 320 × 170 via `LilyGo_T_Embed` / LovyanGFX.
- Home FogLabs con stato scheda, display, Wi-Fi e heap.
- Pagina rete: mostra solo la rete Wi-Fi configurata dall'utente, IP e RSSI; non esegue scansioni.
- Pagina LED: demo della corona APA102 a 7 LED; rotazione encoder per regolare la luminosità e pressione per attivare/disattivare la demo.
- Pagina informazioni: versione firmware, chip, CPU e flash.
- Navigazione con encoder rotativo; nella pagina LED la rotazione regola la luminosità (24–160) e la pressione commuta la demo. Mapping del modello base configurato nel sorgente (GPIO 2/1 e pulsante GPIO 0).
- Collegamento Wi-Fi disattivato se SSID e password restano vuoti: la dashboard locale continua a funzionare.

## Integrazione con AETHER

Se viene configurato il Wi-Fi e un token casuale di almeno 32 caratteri, il firmware espone solo:

- `GET /api/v1/status` — stato della scheda e del display.
- `POST /api/v1/restart` — riavvio esplicito, autenticato.
- `POST /api/v1/ota` — aggiornamento OTA autenticato, con verifica SHA-256 e partizioni dual OTA.

La rotta GPIO restituisce sempre `403`; la allowlist è vuota. Nessuna uscita arbitraria è disponibile. Per la gestione da fuori rete usare una VPN privata e non aprire porte pubbliche sul router.

## Build e flash USB su Windows 10/11

1. Collega il T-Embed base con un cavo USB dati.
2. Dalla cartella principale di AETHER avvia `FLASH-LILYGO-T-EMBED.bat` (in alternativa puoi aprire `BUILD-AND-FLASH.bat` in questa cartella). Al primo uso, conferma l’installazione di PlatformIO se richiesto. Puoi saltare la configurazione Wi-Fi: il display e il flash USB funzionano anche senza rete.
3. Se richiesto, lascia installare PlatformIO nel Python dell'applicazione; è lo strumento di compilazione firmware, non un componente vocale.
4. Inserisci la porta COM e attendi build e upload.
5. Se la scheda non entra in modalità download, tieni premuto BOOT, premi e rilascia RESET, quindi rilascia BOOT e riprova.

La prima compilazione richiede Internet per scaricare toolchain e librerie. I file risultanti vengono creati in `.pio/build/foglabs_tembed/`. `include/secrets.h` è locale e non viene inserito nell’archivio: SSID/password/token sono facoltativi per il solo uso USB.

## Flash tramite pannello AETHER

In ESP32-S3 Control Center premi `PREPARA PROFILO T-EMBED`. Il pannello imposta 16 MB, QIO e 80 MHz e prepara gli offset standard usati da questa build:

- bootloader: `0x0`
- tabella partizioni: `0x8000`
- `boot_app0.bin`: `0xe000`
- applicazione: `0x10000`

Seleziona i file corrispondenti generati dalla build e verifica i percorsi prima di scrivere. Per OTA remoto, usa il firmware `firmware.bin` con il token configurato e tabella partizioni inclusa.

## Hardware target

Il profilo usa ESP32-S3, flash 16 MB, QIO 80 MHz e PSRAM OPI. Il display è ST7789V 320 × 170. I sette LED APA102 sono configurati sui GPIO 39 (data) e 40 (clock), come nell'esempio LILYGO. La board CC1101 non è supportata da questo profilo: ha differenze hardware e non deve ricevere questo firmware.

## Dipendenze software

- Espressif Arduino core tramite PlatformIO.
- LILYGO `LilyGo-display-library` e LovyanGFX per il display.
- FastLED per APA102.

Le dipendenze si risolvono durante la prima compilazione. Nessun binario compilato è incluso nel pacchetto perché la build deve essere generata per la revisione hardware reale.

## Limiti di verifica

Il codice sorgente e i contratti software vengono verificati nel pacchetto, ma questa sessione non dispone di PlatformIO o di una T-Embed fisica. Di conseguenza non dichiaro una build hardware compilata, né un flash o una prova display eseguiti. La verifica finale va fatta sul dispositivo reale.
