AETHER / JARVIS 5.18.2

Questa release rimuove il bot conversazionale Google Chat (resta il webhook in uscita), ripara il 3D Viewer e prepara JARVIS MINI per LILYGO T-Embed base.

3D: apri JARVIS PRIME → FOG 3D ENGINE. La pagina usa import map Three.js e verifica la sessione owner lato server.

LILYGO: firmware in firmware/FOGLABS_T_EMBED_OS. Dopo il push del progetto, GitHub Actions compila e pubblica l'artifact jarvis-mini-t-embed-base con immagine full-flash .bin e FLASH-PREBUILT-FIRMWARE.bat.

Non viene incluso un .bin compilato in questo archivio: l'ambiente di preparazione non dispone della toolchain ESP32 né accesso al package index. Non flashare un file placeholder.

Il firmware T-Embed è una console collegata con display, encoder, LED, provisioning Wi-Fi e API locali protette. Non implementa ancora audio PDM/I2S o voice AI standalone.


RELEASE 5.18.4: il visualizzatore 3D ora usa un ticket proprietario a breve durata generato dal Command Center; non dipende dalla lettura diretta del profilo in localStorage. Nessun nuovo Secret richiesto.
