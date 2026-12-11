# AETHER/JARVIS 5.14.1 — MOBILE AI + NATURAL VOICE FIX

## Correzioni principali

- Cloudflare/mobile: gli slot API e il provider attivo vengono salvati in `localStorage` per dispositivo, con migrazione dal precedente `sessionStorage` v1. Le chiavi non si sincronizzano tra PC e telefono. L'interfaccia spiega che il browser storage non è cifrato da AETHER e consiglia dispositivi personali.
- Mobile: WebGPU locale viene escluso. Se è già configurato uno slot cloud, il browser seleziona quello; in assenza di credenziali mostra la configurazione richiesta invece di avviare un download LLM non supportato.
- Chat Gemini Cloudflare: streaming SSE, default `gemini-3.8-flash`, ragionamento LOW in RAPIDA, MEDIUM in NORMALE, HIGH in FOCUS/MASSIMA.
- Voce: catalogo Gemini completo con 30 voci predefinite e catalogo esteso opzionale. Charon viene scelta in automatico quando il catalogo è disponibile; tutte le voci possono essere ascoltate con PROVA USCITA AUDIO.
- Gemini TTS usa `gemini-3.8-flash-lite-tts`; i blocchi vocali mobile sono più brevi per ridurre il ritardo prima della riproduzione. La chiave dello slot Gemini è indipendente dal provider usato per la chat.
- Mobile audio: AudioContext e SpeechSynthesis vengono sbloccati durante un gesto dell'utente per migliorare la compatibilità iOS/Android.
- Locale Windows: aggiunta la rotta POST `/api/ai/tts-voices` per il catalogo voci protetto da DPAPI; il server usa la chiave dello slot Gemini senza esporla all'interfaccia.
- Le voci Windows e browser sono mostrate solo se realmente esposte dal dispositivo. Nessun pacchetto TTS viene installato.

## Configurazione richiesta su telefono

1. Aprire il dominio Cloudflare Pages in HTTPS.
2. Aprire CONNESSIONE AI e salvare un provider cloud con API key e Model ID. Modello Gemini consigliato: `gemini-3.8-flash`.
3. Per le voci Gemini Natural, salvare anche uno slot Gemini con la relativa chiave; può restare inattivo mentre la chat usa un altro provider.
4. Aprire le impostazioni voce e premere RILEVA VOCI DISPONIBILI.
5. Concedere i permessi microfono/camera quando richiesti. Se SpeechRecognition non è disponibile, il microfono usa MediaRecorder e trascrizione via OpenAI, Groq o Gemini.

## Sicurezza e limiti

- Le API key web vengono conservate in `localStorage`, non cifrate da AETHER. Il browser e gli script dello stesso sito possono leggerle. Usare dispositivi personali e premere DIMENTICA CHIAVE prima di cederli. Ogni device va configurato separatamente.
- Le richieste API/TTS vengono inviate via HTTPS alle Pages Functions e al provider per l'elaborazione. Quota e costi dipendono dal provider e dal piano API.
- Le voci Gemini predefinite sono multilingua; l'API TTS riceve le istruzioni di lettura in italiano. Le voci non sono tutte ufficialmente etichettate come maschili; AETHER non inventa il genere della voce.
- I test automatici non equivalgono a una prova su ogni iPhone/Android. Non è stato eseguito un test fisico su tutti i modelli di telefono o browser.


Superseded in 5.14.1: Gemini voices remain visible before key setup (disabled until configured), Orus is the default male preset, and mobile TTS uses the lower-latency Flash-Lite model.
