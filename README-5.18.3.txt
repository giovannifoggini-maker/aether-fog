AETHER / JARVIS 5.18.3 — PRIME 3D FIX + JARVIS MINI T-EMBED BASE

APP / PRIME
- Google Chat conversational bot removed. Outbound webhook only.
- Fixed Three.js import mapping and same-tab voice navigation to the owner-only 3D viewer.
- GLTF/OBJ local imports accept multiple files so .bin, .mtl and textures can be loaded together.
- The PRIME catalog continues to label modules as integrated, partial, foundation or planned.

JARVIS MINI — LILYGO T-EMBED BASE (NO CC1101)
- Display 320x170, rotary encoder, 7 APA102 LEDs, Wi-Fi setup portal and authenticated device status/restart/OTA API.
- First boot: the screen shows a temporary Wi-Fi AP name and random password. Connect a phone to that AP, visit http://192.168.4.1, enter home Wi-Fi, copy the new 64-hex device token and save.
- Encoder: rotate to change pages; Home click opens Network; Network/About click returns Home; LED click toggles LEDs; rotate on LED adjusts brightness; hold on LED returns Home; hold on Network for 2.2 seconds clears Wi-Fi and starts setup again.
- Arbitrary GPIO controls remain disabled. No radio/HID actions are included.

HOW TO OBTAIN THE PREBUILT BIN
1. Upload/replace the files in the GitHub repository root and commit to the main branch.
2. Open the repository Actions tab and select "Build JARVIS Mini T-Embed firmware".
3. If the workflow did not start automatically, press "Run workflow".
4. Wait for a green/successful run and download its artifact named "jarvis-mini-t-embed-base".
5. Extract the artifact and run FLASH-PREBUILT-FIRMWARE.bat; enter the COM port when requested.
6. Configure Wi-Fi on first boot using the device's setup AP, then pair its generated token in AETHER's ESP32 device panel.

IMPORTANT
- This ZIP contains the PlatformIO sources and GitHub Actions builder, not a precompiled .bin. The build host used here has no ESP32 toolchain/PlatformIO and cannot compile hardware firmware; do not treat an empty or placeholder file as a flashable image.
- The GitHub Actions workflow produces the combined .bin and USB flash .bat only after a successful compile. Flash only the artifact from a successful run.
- This release is a connected device console, not yet a standalone voice assistant: PDM microphone, I2S speaker and wake-word audio are not implemented in the firmware.
- The 3D viewer requires a modern browser with WebGL and Internet access for the Three.js CDN. For GLTF/OBJ files with dependencies, select/drop all related .bin, .mtl and texture files together.


RELEASE 5.18.5: il visualizzatore 3D ora usa un ticket proprietario a breve durata generato dal Command Center; non dipende dalla lettura diretta del profilo in localStorage. Nessun nuovo Secret richiesto.

RELEASE 5.18.5 — FIX VISUALIZZATORE 3D: apri il Command Center, seleziona APRI 3D VIEWER. Il Command Center chiede un ticket firmato al server e lo passa nel frammento URL; il viewer rimuove il ticket dalla barra indirizzi e lo verifica con una Pages Function prima di caricare Three.js. Nessun nuovo Secret: sono riutilizzati FOGLABS_OWNER_CODE e FOGLABS_SESSION_SECRET. L'apertura diretta senza ticket mostra una spiegazione utile.
