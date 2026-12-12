# AETHER / JARVIS 5.17.4 — Messaggi diretti su Google Chat

## Modifiche
- Aggiunge comandi vocali espliciti per inviare messaggi liberi nello spazio Google Chat collegato.
- Esempio: «Jarvis, invia ciao a Google Chat».
- Supporta anche la forma «Jarvis, invia a Google Chat: ciao».
- I report di analisi restano un percorso distinto e continuano a includere le fonti effettivamente consultate.
- I messaggi liberi e i report terminano con la firma «AETHER / JARVIS — FogLabs».
- L'endpoint continua a richiedere same-origin, sessione proprietario valida e Secret GOOGLE_CHAT_WEBHOOK_URL.
- Il comando vocale esplicito è l'autorizzazione all'invio; i comandi digitati richiedono conferma.

## Uso
- «Jarvis, invia ciao a Google Chat».
- «Jarvis, invia a Google Chat: Sono in ritardo di dieci minuti».
- «Jarvis, invia i risultati dell'analisi su Google Chat».
