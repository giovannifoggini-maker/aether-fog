# AETHER / JARVIS 5.17.0 — Voice-first main application

## Changes
- Automatic voice capture now finalizes after a 1000 ms silence window. Browser speech-recognition callback timing can add latency beyond this configured threshold.
- Main feature navigation is placed in a collapsed manual-access menu; the voice router can open the supported modules.
- Text chat is kept as a collapsed fallback rather than the primary interaction.
- Start, stop, profile and AI connection controls remain visible because microphone permission, identity and API credentials need deliberate manual handling.
- Added spoken controls for opening Google Chat reports, voice settings, focus/voice profiles and response-volume level.
- Voice requests to send a completed Google Chat analysis now ask for the spoken phrase “Jarvis, conferma” or “Jarvis, annulla”. Manual confirmation remains available from the report panel.
- Google Chat receives structured analysis reports only, not free-form conversation messages.

## Verification boundaries
- Static source checks and the repository's automated test suite are run for this package.
- Live microphone recognition depends on browser/device support and permissions.
- A real Google Chat delivery requires a deployed Cloudflare project, a valid owner session, and the user's private webhook Secret.
- This release does not claim that every external browser action can be launched without a click: popup restrictions, file pickers, permission prompts, and hardware flashing can require direct user interaction.
