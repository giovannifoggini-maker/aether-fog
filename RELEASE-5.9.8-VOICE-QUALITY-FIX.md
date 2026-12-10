# AETHER / JARVIS 5.9.8 — VOICE QUALITY FIX

- Neural TTS batches complete sentences into requests of up to about 2,200 characters. This removes the prior one-request-per-short-sentence behaviour.
- Voice rate now follows the selected natural/cinematic/dynamic profile within a modest range; no forced +11% speed. Pitch is neutral.
- Added selectable Italian male voice IDs: Giuseppe, Diego, Gianni, Alessio Multilingual and Marcello Multilingual, alongside the prior Giuseppe Multilingual option.
- The backend rejects an invalid selected voice instead of silently substituting another voice.
- Neural/Windows SAPI failures are surfaced to the user rather than silently switching to a different voice.
- Windows SAPI is used only after the app confirms that at least one enabled Italian system voice is installed.

The neural engine still requires an internet connection in the local desktop app. Voice quality and start latency can vary with the connection and the speech service. Cloudflare Pages uses voices exposed by the browser.
