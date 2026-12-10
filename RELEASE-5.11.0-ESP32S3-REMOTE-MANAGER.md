AETHER/JARVIS 5.11.0 — ESP32-S3 REMOTE MANAGER

- Assistente: prompt rafforzato per italiano medio-alto, appellativo vocativo “Signore”, spazi e punteggiatura coerenti, ragionamento strutturato e dichiarazioni di azione solo dopo conferma reale.
- ESP32-S3: profili scheda persistenti, token protetti con Windows DPAPI, lettura stato, allowlist GPIO lato firmware disabilitata per default, archivio firmware con SHA-256 e OTA autenticato.
- Flash USB: esptool-js 0.7.1 caricato on-demand nel browser; supporto a più file .bin con offset, chip guard ESP32-S3, progressione e verifica.
- Correzione: aggiunti gli endpoint GET per elenco dispositivi, elenco firmware e stato scheda; i vecchi controlli UI chiamavano questi percorsi ma non erano implementati.
- Firmware agente sorgente incluso in firmware/ESP32S3_AETHER_AGENT, con tabella partizioni 16 MB a doppio slot OTA. Nessun .bin precompilato incluso.

LIMITI REALI
- La prima installazione dell'agente richiede compilazione PlatformIO e flash USB con file/offset prodotti dalla build. Non è stato generato un binario in questa sessione perché PlatformIO non è installato nell'ambiente.
- OTA funziona solo dopo aver installato un firmware compatibile con le partizioni OTA e con l'agente AETHER. La rete deve essere LAN privata o VPN attendibile; non aprire porte pubbliche.
- Il profilo firmware è generico ESP32-S3 16 MB. Per LILYGO T-Embed usare le impostazioni documentate e verificare la revisione hardware; GPIO rimane disabilitato finché non viene configurata un'allowlist basata sullo schema esatto.
- Il flash USB richiede Chrome/Edge con Web Serial, la scheda collegata e corretti .bin/offset. Nessun flash hardware è stato eseguito in questo ambiente.

FIX DI INTEGRAZIONE OTA
- Lupload remoto invia ora multipart/form-data, compatibile con il callback di upload di Arduino WebServer; digest SHA-256 passato in header e verificato dal firmware.
- I percorsi di firmware rifiutano separatori e traversal anziché normalizzare silenziosamente il nome.

PROFILO SCHEDA
- Configurazione PlatformIO allineata al repository ufficiale LILYGO T-Embed: `espressif32@6.12.0`, `board = lilygo-t-display-s3`, flash 16 MB, QIO 80 MHz, USB CDC e PSRAM OPI. L'agente non inizializza le periferiche integrate.
- Flash USB espone anche QIO/DIO e frequenza 80/40/26 MHz; default QIO 80 MHz coerente con la configurazione T-Embed.
