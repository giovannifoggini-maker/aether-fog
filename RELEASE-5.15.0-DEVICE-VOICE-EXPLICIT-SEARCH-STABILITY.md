# AETHER/JARVIS 5.15.0 — DEVICE VOICE / EXPLICIT SEARCH / STABILITY

## Voice without API keys
- Default speech output now uses actual Italian voices exposed by the current device/browser (Windows SAPI or browser SpeechSynthesis on Windows, Android and iOS). It does not require Gemini, an API key, account, voice package or voice download.
- Cloud Gemini voices appear only when a Gemini key exists. A stale cloud voice selection falls back to the device voice; cloud TTS and Windows SAPI failures also fall back instead of silencing the response.
- Automatic voice ranking prefers an Italian Natural/Neural voice where the browser actually exposes one, then a recognizable masculine Italian voice, then the best remaining Italian system voice. The quality still depends on voices installed/enabled by the operating system/browser.

## Explicit-only research
- Web search is never triggered by words such as “oggi”, “meteo”, “verifica”, “prezzo” or “ultime notizie” alone.
- Research starts only after “Avvia ricerca [argomento]”. The two-turn flow is also supported: say “Avvia ricerca”, then provide the topic. “Annulla ricerca” exits the armed state.

## Stability
- Mobile AI responses use a non-streaming JSON completion to avoid token-by-token DOM updates and reduce browser memory/CPU pressure. Desktop streaming remains, but UI paints are throttled.
- Mobile generation budgets and Canvas reactor particle count/frame rate are reduced.
- A single in-flight AI response is permitted; the send button is disabled until the reply completes.
- Cloud request timeout remains active until the response body has been consumed, not just until headers arrive.
- Mobile wake/listening no longer fails only because WebGPU is absent; the device can still use browser speech input/output. Actual AI generation on a phone still requires a provider key unless the device can run a supported local model.

## Honest limitations
- Browser SpeechSynthesis uses voices already provided by Windows, Android, iOS or the browser. AETHER cannot guarantee a particular natural male voice on every device or install a premium voice without the user's OS support.
- If a mobile browser lacks SpeechRecognition, keyless speech-to-text is not guaranteed. The built-in microphone recorder fallback still needs a configured transcription provider; text chat remains available.
- No physical mobile device, Windows SAPI configuration, or live provider account was available for acoustic or end-to-end testing in this build environment.
