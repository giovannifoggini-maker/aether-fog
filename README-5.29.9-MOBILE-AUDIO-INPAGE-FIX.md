# JARVIS PRIME 5.29.9 — Mobile audio in-page fix

## Cosa cambia

- Su telefoni e tablet, JARVIS non usa più `SpeechRecognition` / `webkitSpeechRecognition` del sistema operativo. Alcuni browser mobili mostrano quel servizio come una sessione vocale/telefonica o un overlay di chiamata.
- L'ingresso vocale mobile usa soltanto il microfono della pagina tramite `getUserMedia` + `MediaRecorder`, con interfaccia visibile `TOCCA PER PARLARE`.
- La registrazione termina dopo circa 1,25 secondi di silenzio, oppure al secondo tocco, quindi la traccia viene chiusa e inviata alla trascrizione.
- I vincoli audio disattivano echo cancellation, noise suppression e auto gain control del browser, evitando il profilo DSP tipico della comunicazione. La trascrizione avviene dopo la registrazione.
- Se la pagina va in background, una registrazione aperta viene scartata e le tracce microfono vengono chiuse.
- Su desktop il riconoscimento vocale nativo resta invariato.

## Limite intenzionale su mobile

Per evitare la sessione/overlay vocale del sistema, il wake word continuo `Jarvis` non resta in ascolto sul telefono. La voce si usa con il pulsante interno alla pagina: attiva JARVIS, tocca `TOCCA PER PARLARE`, parla, poi attendi l'invio automatico dopo la pausa. Non viene avviata alcuna chiamata telefonica o WebRTC.

## Invariato

Account Giovanni e Greg, ruoli, token, password, permessi, provider AI, STT Cloudflare, FOG LAB, circuit builder, CAD/XRAY, ottimizzazione dispositivo e tema nero/ambra. Nessuna migrazione D1 o nuovo Secret richiesto.

## Pubblicazione

Sostituire il contenuto del progetto Cloudflare Pages con questo pacchetto e ridistribuire. Il binding Workers AI `AI` o un provider STT configurato continua a essere necessario per trascrivere l'audio.

## Verifica

I test automatici verificano che i telefoni non inizializzino il servizio SpeechRecognition nativo, che la registrazione usi il microfono interno alla pagina e che non siano usate API di telefonia/WebRTC. La prova finale su telefono fisico resta necessaria.
