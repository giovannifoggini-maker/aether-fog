# JARVIS MINI — LILYGO T-Embed base (senza CC1101)

Firmware per il **T-Embed base originale**, non per T-Embed CC1101/SI4732. Interfaccia FogLabs/JARVIS MINI con display 320×170, encoder, corona APA102 a 7 LED e provisioning Wi-Fi iniziale.

## Primo avvio senza compilare credenziali

1. Flashare il firmware compilato per T-Embed base.
2. All'avvio, se non trova una rete salvata, crea un access point `JARVIS-MINI-XXXX`.
3. Sul display, aprire la pagina NETWORK / SETUP per leggere nome rete e password dell'access point.
4. Collegare telefono o PC a quell'access point e aprire `http://192.168.4.1`.
5. Inserire SSID e password del Wi-Fi domestico. Il portale genera un token dispositivo di 256 bit: copiarlo e conservarlo per inserirlo nel pannello ESP32 di AETHER/JARVIS.
6. Salvare. La scheda riavvia, si collega al Wi-Fi e abilita le API locali autenticate.

Le credenziali vengono memorizzate nella NVS della scheda, non nel firmware condivisibile. Se il Wi-Fi non è disponibile o non riesce a collegarsi, il portale di configurazione viene riattivato.

## Controlli

- Encoder: naviga le pagine.
- Pressione: seleziona/commuta la demo LED.
- Pagina Home: stato dispositivo, Wi-Fi e heap.
- Pagina Network / Setup: connessione o credenziali di provisioning.
- Pagina Status Lights: luminosità e demo dei sette APA102.
- Pagina System Info: versione, chip, CPU e flash.

## API locali

Con Wi-Fi configurato e token memorizzato, espone:

- `GET /api/v1/status` — stato della scheda.
- `POST /api/v1/restart` — riavvio esplicito, autenticato.
- `POST /api/v1/ota` — OTA autenticato, SHA-256 e partizioni dual OTA.
- `POST /api/v1/gpio` — risposta 403: GPIO arbitrari non esposti.

Non aprire porte pubbliche sul router. Per accesso remoto usare una VPN privata.

## Build e immagini firmware

Il progetto PlatformIO è in `firmware/FOGLABS_T_EMBED_OS`. Il workflow GitHub Actions `.github/workflows/build-foglabs-t-embed.yml` compila e pubblica come artifact:

- `JARVIS-MINI-T-EMBED-BASE-full-flash.bin` (immagine combinata da flashare a offset `0x0`);
- `firmware.bin` e componenti separati;
- `FLASH-PREBUILT-FIRMWARE.bat` e istruzioni.

Dopo aver pubblicato la cartella su GitHub, aprire Actions → Build JARVIS Mini T-Embed → ultimo run riuscito → Artifact `jarvis-mini-t-embed-base` e scaricare lo ZIP. Estrarre e avviare `FLASH-PREBUILT-FIRMWARE.bat`.

Per la build locale usare `BUILD-AND-FLASH.bat`. La prima compilazione richiede Internet per scaricare toolchain e librerie.

## Profilo hardware ufficiale

LILYGO T-Embed base: ESP32-S3 240 MHz, flash 16 MB, PSRAM 8 MB, display ST7789V 320×170, 7 APA102, encoder, doppio microfono MEMS PDM, amplificatore MAX98357A e speaker. In questa versione i microfoni e lo speaker non sono ancora usati per streaming vocale/AI: il firmware realizza la console locale, Wi-Fi, LED, status e API di gestione. L'AI e la conversazione restano sul sistema AETHER/JARVIS o sul PC collegato.

Specifiche verificate sulla documentazione ufficiale LILYGO: https://wiki.lilygo.cc/products/t-embed-series/t-embed/
