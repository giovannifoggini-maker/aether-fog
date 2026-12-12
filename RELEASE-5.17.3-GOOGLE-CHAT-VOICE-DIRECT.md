# AETHER / JARVIS 5.17.3 — Invio diretto vocale su Google Chat

## Modifiche
- Mantiene il provider AI Horde già introdotto nella release 5.17.2 e il motore Ollama locale opzionale.
- Dopo un comando vocale esplicito come «Jarvis, invia i risultati dell’analisi su Google Chat», JARVIS pubblica direttamente l’ultimo report completato: non richiede un secondo «conferma» e non richiede di premere il pulsante.
- L'invio resta subordinato al profilo proprietario verificato e al webhook configurato.
- Il pulsante nel pannello continua a offrire invio manuale con conferma visiva.
- Ogni report termina con la firma «AETHER / JARVIS — FogLabs».
- Il report continua a contenere domanda, risultato e solo le fonti effettivamente consultate.

## Uso
1. Completa un'analisi con JARVIS.
2. Pronuncia chiaramente: «Jarvis, invia i risultati dell’analisi su Google Chat».
3. JARVIS comunica l'esito dell'invio; non occorre premere pulsanti.

Il webhook invia esclusivamente report strutturati allo spazio Google Chat configurato. Non è una chat 1:1 né un canale per messaggi arbitrari.
