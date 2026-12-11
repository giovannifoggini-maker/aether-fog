# AETHER/JARVIS 5.15.1 — Device Voice, Explicit Research, Stability

## Voce senza chiavi API
- L’uscita vocale usa SpeechSynthesis del browser e le voci già disponibili su Windows, Android o iOS. Non richiede chiavi, account, pacchetti TTS o download di modelli vocali.
- Le voci Gemini restano opzionali e compaiono solo quando è configurata una credenziale; una selezione cloud non valida ricade sulla voce del dispositivo.
- La voce automatica preferisce una voce italiana contrassegnata Natural/Neural quando il sistema la espone, poi una voce maschile italiana riconoscibile, poi la migliore voce italiana disponibile.
- La qualità dipende esclusivamente dal catalogo vocale del sistema/browser: l’app non installa né crea voci neurali.

## Ricerca web esplicita
- Nessuna ricerca automatica basata su parole chiave o sul tipo di domanda.
- La ricerca parte solo quando il messaggio inizia con “avvia ricerca”, facoltativamente seguito subito dall’argomento.
- È possibile dire “avvia ricerca” da solo e fornire l’argomento nel messaggio successivo; “annulla ricerca” disarma la modalità.

## Qualità e stabilità delle risposte
- Il modello locale predefinito è Llama 3.2 3B bilanciato; la preferenza salvata dai vecchi rilasci viene migrata, così un precedente 1B non continua a rendere le risposte più limitate. Il modello 1B resta selezionabile per PC con poca VRAM.
- Le richieste chat usano risposte JSON non in streaming per evitare aggiornamenti DOM token-per-token e problemi SSE nei browser mobili.
- Una sola richiesta AI alla volta; il pulsante di invio resta disabilitato durante la generazione.
- Budgets di risposta moderati e cronologia limitata; l'utente può scegliere RAPIDA, NORMALE, FOCUS o MASSIMA. Il 3B è più capace del vecchio 1B ma richiede più memoria GPU.
- Limiti moderati per cronologia e token, fallback voce protetto da errori non gestiti, meno riavvii del motore vocale su mobile.
- La voce locale non sostituisce un modello AI: per generare risposte senza provider cloud serve un modello locale compatibile sul PC. Su telefono senza modello/provider, la voce può leggere testo ma non generare risposte AI da sola.

## Verifiche
- La qualità e la disponibilità delle voci dipendono dal dispositivo e dalla lingua installata.
- I browser mobili possono limitare il riconoscimento vocale in ingresso; l’uscita vocale tramite SpeechSynthesis è un’API distinta.
