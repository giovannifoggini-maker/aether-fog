# AETHER 5.10.0 — System voice only

- Removed Edge TTS and its automatic pip installation.
- INSTALLA.bat no longer installs any optional voice package.
- launcher.py no longer checks for or installs voice add-ons.
- Windows local playback uses the existing Windows SAPI voices when present.
- Browser SpeechSynthesis is used when Windows has no compatible SAPI voice.
- The voice selector and voice test button remain available.
- No voice packs or TTS packages are downloaded by AETHER.

The application still requires Python for its local server. Qwen model weights are a separate AI-model download when the local AI is first loaded.
