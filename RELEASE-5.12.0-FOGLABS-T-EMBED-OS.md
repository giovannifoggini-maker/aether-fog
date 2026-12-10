# AETHER/JARVIS 5.12.0 — FOGLABS T-EMBED OS

## LILYGO T-Embed base: safe on-device screen dashboard
- Added `firmware/FOGLABS_T_EMBED_OS`, an original FogLabs OS firmware project for the standard T-Embed base.
- Uses the board-specific LILYGO display class for the ST7789V 320×170 screen and FastLED APA102 ring (7 LEDs, data GPIO39, clock GPIO40).
- On-device pages: Home, saved Wi-Fi status, status-light settings, and system information.
- Rotary encoder navigation. On the status-light page, rotation adjusts LED brightness and pressing the encoder toggles the LED demo.
- Displays ESP32-S3 chip, CPU, flash size and free heap.
- Wi-Fi connects only to credentials explicitly entered by the owner; no Wi-Fi scans.
- Optional AETHER integration offers authenticated status, restart and OTA update with SHA-256 verification.
- Arbitrary GPIO outputs remain disabled and return HTTP 403.
- Added root-level `FLASH-LILYGO-T-EMBED.bat` for one-click build-and-flash entry. The first run asks for permission to install PlatformIO if needed; the build then asks for the COM port. Wi-Fi and OTA credentials are optional.
- Added AETHER USB flash preset for T-Embed base: 16 MB, QIO, 80 MHz, 460800 baud, with bootloader/partition/boot_app0/app segment offsets.

## Scope and limitations
- FogLabs OS is independent and is not a rebranded Bruce firmware. It is a safe original dashboard; it does not include offensive-security, radio-interference, USB-HID automation or arbitrary GPIO features.
- The CC1101 and SI4732 variants are not supported by this firmware profile; do not mix board revisions.
- PlatformIO and upstream libraries are fetched on first build; no precompiled `.bin` is included.
- This environment had no PlatformIO compiler and no physical T-Embed. Static tests do not prove a successful hardware build, USB flash, screen output or OTA run.
