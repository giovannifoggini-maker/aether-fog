# JARVIS MINI — T-Embed BASE BIN BUILDER (5.20.2)

Questa release aggiunge il generatore Windows del file full-flash `.bin` per il LILYGO T-Embed base.

## Generare il BIN

1. Estrarre l'intero archivio del progetto su Windows 10/11.
2. Verificare che Python 3.10+ sia installato e che il PC abbia una connessione Internet.
3. Fare doppio clic su `GENERA-BIN-JARVIS-MINI.bat`.
4. Il batch installa PlatformIO/esptool se necessario, compila `jarvis_mini_tembed` e crea l'immagine full-flash.
5. Il BIN appare in `dist/jarvis-mini-t-embed-base/JARVIS-MINI-T-EMBED-BASE-full-flash.bin`.

## Flash

Nella cartella di output eseguire `FLASH-PREBUILT-FIRMWARE.bat` e indicare la porta COM. Usare un cavo USB dati; non scollegare durante la scrittura.

## Compatibilità

Target: LILYGO T-Embed base, ESP32-S3, 16 MB flash, OPI PSRAM. Non usare sulla variante T-Embed CC1101.

## Funzioni di questa immagine

Display 320x170, encoder, 7 LED APA102, provisioning Wi-Fi locale, endpoint autenticati per stato/riavvio/OTA. Il firmware attuale non implementa ancora wake-word, acquisizione microfono PDM o sintesi vocale I2S: non è ancora un assistente vocale autonomo.

## Verifiche e limiti

I test software del repository sono stati eseguiti. La compilazione ESP32 non è inclusa in questo ambiente: il BIN viene generato sul PC Windows dal batch oppure dal workflow GitHub Actions `Build JARVIS Mini T-Embed firmware`. Non considerare il progetto compilato fino a quando il processo PlatformIO termina con exit code 0 e l'artefatto BIN è presente.
