# AETHER/JARVIS 5.14.1 — Mobile AI and Natural Voice Fix

## Regressions fixed
- The 30 Google prebuilt TTS voices are now visible in the voice selector even before a Gemini credential is configured. They are clearly marked as requiring a Gemini API key and cannot be accidentally selected without one.
- Male/female metadata follows the published Google voice catalogue. The default Gemini voice is Orus (male, firm); other actual male voices are grouped first, without inventing system voice names.
- Gemini TTS now uses `gemini-3.8-flash-lite-tts`, intended for lower-latency conversational speech. Mobile TTS request chunks are smaller to reduce time to first audio.
- Male prebuilt voice IDs receive a restrained Italian masculine voice direction; female selections do not receive a conflicting masculine style.
- Mobile voice input explains the difference between browser speech recognition and the press-to-talk MediaRecorder fallback. Always-on wake-word listening is not promised on mobile.
- Chat on mobile uses saved cloud provider slots from that same browser. Local WebGPU remains desktop-only; a PC API key never magically syncs to a phone.

## Setup on a phone
1. Open the deployed site over HTTPS.
2. Open CONNESSIONE AI, choose Google Gemini, add the API key and model ID `gemini-3.8-flash`, then save and test.
3. Keep the Gemini slot saved even if another provider handles chat; the Gemini slot powers Gemini Natural voices.
4. Open voice settings, choose `ORUS · JARVIS · MASCHILE FERMO` or another male preset, then use PROVA VOCE.
5. For microphone input, use browser recognition if available; otherwise hold TIENI PREMUTO PER PARLARE and release to send.

## Privacy and limitations
- Browser API keys are stored in localStorage on this device. They are not encrypted by AETHER and can be read by scripts executing on the same origin. Use only a personal device and remove keys with DIMENTICA CHIAVE before handing it over.
- Gemini Natural sends the text to Google over HTTPS and may consume free/paid quota according to the user's account and current pricing.
- The local PC can use its installed browser/SAPI voices. A phone cannot access Windows voices installed on the PC.
- The code has been tested with automated checks; no physical iPhone/Android device, live Gemini API key, or real acoustic playback was available in this build environment.
