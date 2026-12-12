# AETHER / JARVIS 5.18.5 — WAKE WORD INTERRUPTS SPEECH

## Modifica

Quando JARVIS sta parlando e il riconoscimento vocale è attivo (Chrome/Edge desktop con SpeechRecognition), pronunciare «Jarvis» o «Jervis» interrompe l'uscita vocale e riapre immediatamente la cattura del comando. L'invio della nuova frase resta regolato dalla pausa di un secondo.

La funzione interrompe i tre backend TTS supportati: Web Speech browser, audio WebAudio del TTS Gemini e TTS locale Windows/SAPI tramite endpoint di stop. Durante la risposta il riconoscimento è riattivato solo per cercare la parola di attivazione; le altre frasi sono ignorate fino a quando la parola viene riconosciuta.

## Note di compatibilità

- Richiede ascolto JARVIS attivo e supporto SpeechRecognition del browser.
- Nei browser mobili senza SpeechRecognition continuo resta disponibile il push-to-talk; l'interruzione tramite wake word non è garantita.
- Il riconoscimento può avere un breve ritardo dovuto al servizio vocale del browser.
- È stato aggiunto un filtro anti-eco basilare che ignora trascrizioni corrispondenti al testo attualmente pronunciato da JARVIS.

## Verifiche

La release include test statici per l'attivazione del wake monitor durante SPEAKING, il filtraggio dell'eco, il taglio dei motori TTS e il ripristino dell'ascolto. La prova finale con microfono e altoparlanti deve essere eseguita sul dispositivo/browser di destinazione.
