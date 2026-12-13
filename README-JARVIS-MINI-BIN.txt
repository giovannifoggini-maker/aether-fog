JARVIS MINI — GENERAZIONE DEL BIN PER LILYGO T-EMBED BASE
==========================================================

IMPORTANTE
Questo archivio contiene il sorgente firmware e un builder Windows. Non contiene
un .bin già compilato. Per ottenere un'immagine autentica occorre compilare con
PlatformIO e il toolchain ESP32, che vengono installati dal BAT al primo uso.

REQUISITI
- Windows 10/11
- Python 3.10 o successivo
- Connessione Internet per scaricare PlatformIO, toolchain e librerie
- Il LILYGO T-Embed BASE (non la variante CC1101)

COME GENERARE IL BIN
1. Estrai TUTTO il progetto in una cartella locale.
2. Fai doppio clic su GENERA-BIN-JARVIS-MINI.bat.
3. Attendi l'installazione di PlatformIO/toolchain e la compilazione.
4. Il file full-flash viene creato in:
   dist\jarvis-mini-t-embed-base\JARVIS-MINI-T-EMBED-BASE-full-flash.bin
5. In quella stessa cartella trovi README-FLASH.txt, SHA256SUMS.txt e
   FLASH-PREBUILT-FIRMWARE.bat.

FLASH USB
Avvia FLASH-PREBUILT-FIRMWARE.bat e indica la porta COM. Se il dispositivo non
entra in download mode, tieni premuto BOOT, premi e rilascia RESET, poi rilascia
BOOT e riprova. Usa un cavo USB dati. Non scollegare durante il flash.

COSA FA QUESTA BUILD ATTUALE
- Display ST7789V 320x170 e interfaccia JARVIS MINI.
- Navigazione encoder e pulsante.
- 7 LED APA102.
- Configurazione Wi-Fi al primo avvio tramite access point locale.
- Endpoint locali autenticati per stato, riavvio e OTA con checksum SHA-256.

LIMITI DA SAPERE
Questa build attuale NON implementa ancora il riconoscimento vocale PDM, la
riproduzione vocale I2S, wake word o streaming audio verso l'AI. Quindi è un
firmware base di interfaccia/gestione dispositivo, non ancora un Jarvis vocale
autonomo. Non attiva GPIO arbitrari, RF o HID.

CONFIGURAZIONE
Il primo avvio crea un access point JARVIS-MINI-XXXX con password mostrata sul
display. Collegati dal telefono e apri http://192.168.4.1. Inserisci il Wi-Fi.
Il token dispositivo viene generato localmente: copialo e custodiscilo.

BOARD PROFILE
ESP32-S3 Dev Module, 16 MB flash QIO 80 MHz, 8 MB OPI PSRAM,
USB CDC on boot e CDC/JTAG, CPU 240 MHz.

Fonti hardware ufficiali: documentazione LILYGO T-Embed.
