# AETHER 5.16.3 — Invio dei report di analisi su Google Chat

Google Chat è un canale di consegna dei report prodotti da JARVIS, non una chat con l'assistente. Dopo un'analisi completata, pronuncia o scrivi una richiesta esplicita come **«Jarvis, invia i risultati dell'analisi su Google Chat»**. Quando la richiesta arriva da un comando vocale esplicito, JARVIS pubblica direttamente il report senza chiedere un secondo «conferma». Dal pannello il pulsante manuale conserva la conferma visiva.

Il report comprende la richiesta originaria, la risposta/analisi completa e le fonti effettivamente consultate quando presenti. Non vengono inventate fonti per analisi senza ricerca web. L'ultimo report resta disponibile solo nella sessione corrente del browser; non viene salvato in localStorage.

## Secrets Cloudflare

In Workers & Pages → progetto Pages → Settings → Variables and Secrets → Production, configura:

- `FOGLABS_SESSION_SECRET`: chiave casuale di almeno 32 caratteri (mantieni quella già creata).
- `FOGLABS_OWNER_CODE`: `Fog user 2024 05`.
- `FOGLABS_OWNER_CLAIM_SECRET`: chiave privata casuale di almeno 32 caratteri; serve anche durante la registrazione del profilo proprietario.
- `GOOGLE_CHAT_WEBHOOK_URL`: URL del webhook in entrata creato nello spazio Google Chat desiderato.

Non inserire questi valori in GitHub, nel codice client o in screenshot. Dopo aver modificato i Secrets, salva e avvia un nuovo deployment. Registrati nel sito con il nome proprietario e la chiave privata di attivazione. Gli altri nomi utente restano profili standard e non possono inviare report.

## Uso

1. Chiedi a JARVIS di svolgere l'analisi.
2. Attendi che abbia completato e mostrato la risposta.
3. Chiedi: **«Invia i risultati dell'analisi su Google Chat»**.
4. Controlla il contenuto nella richiesta di conferma e approva l'invio.

Il webhook Google Chat pubblica nello spazio associato all'URL; non è un canale per messaggi privati 1:1. L'endpoint server accetta esclusivamente un oggetto `report` strutturato e rifiuta i messaggi liberi.

Ogni report inviato termina con la firma **AETHER / JARVIS — FogLabs**.


## Messaggi liberi da comando vocale (5.17.4)
Dopo aver configurato il webhook e verificato il profilo proprietario, puoi dire «Jarvis, invia ciao a Google Chat» oppure «Jarvis, invia a Google Chat: Sono in ritardo». Il testo dettato viene inviato direttamente con firma AETHER / JARVIS — FogLabs. I report di analisi restano separati.
