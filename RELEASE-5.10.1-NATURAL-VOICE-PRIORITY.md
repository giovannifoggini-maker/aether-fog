# AETHER 5.10.1 — Natural voice priority

## Voice output
- The voice picker now combines browser SpeechSynthesis voices with installed Windows SAPI voices.
- Microsoft Edge is launched before Chrome on Windows so its built-in voice list can expose Microsoft Natural/Online voices when the device/browser already makes them available.
- Automatic mode prefers Italian Natural/Neural/Online browser voices. If none are available, it uses existing Windows SAPI voices or the best available browser voice.
- Each browser voice and SAPI voice is identified separately; the selected engine is honored exactly.
- Speech chunks are longer to reduce pauses, and the natural profile uses neutral rate and pitch values.
- No TTS package, voice pack, or optional voice component is installed or downloaded by AETHER.

## Important limitation
AETHER can only select voices already exposed by Edge, Chrome, or Windows. Natural voices are not guaranteed to exist on every PC. If Edge does not list an Italian Natural/Online voice, the app cannot manufacture one offline without adding a speech engine or downloading a voice; it will clearly fall back to the existing system/browser voices.

## Preserved
- 8 custom API slots and existing provider configuration
- Radio, camera, local server and Cloudflare functions

Microsoft documentation: Edge allows web apps using SpeechSynthesis to use online text-to-speech voices, described as higher quality than the default system voices: https://learn.microsoft.com/it-it/deployedge/microsoft-edge-browser-policies/configureonlinetexttospeech
