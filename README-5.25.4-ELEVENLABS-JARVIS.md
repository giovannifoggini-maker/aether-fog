# JARVIS PRIME 5.25.4 — Voce personale ElevenLabs

Questa release aggiunge il motore vocale ElevenLabs per usare la voce JARVIS 5.2 scelta dall'utente, lasciando intatti ingresso microfono, wake word, conversazione AI, interruzione vocale e le voci di sistema già disponibili.

## Attivazione su Cloudflare Pages

1. Apri **Cloudflare Dashboard → Workers & Pages → progetto JARVIS → Settings → Variables and Secrets**.
2. Aggiungi un **Secret** chiamato `ELEVENLABS_API_KEY` e incolla la API key copiata dal tuo account ElevenLabs.
3. Facoltativamente, imposta anche `ELEVENLABS_VOICE_ID` se in futuro vuoi cambiare voce senza modificare il codice. Se non è presente, viene usato il Voice ID già configurato per JARVIS 5.2.
4. Salva e avvia un nuovo deploy del progetto Pages.
5. Accedi con il profilo proprietario verificato, apri **IMPOSTAZIONI VOCE E RISPOSTE**, seleziona **JARVIS 5.2 · ELEVENLABS** e premi **PROVA USCITA AUDIO**.

Il Voice ID è un identificativo, non una chiave segreta. La API key ElevenLabs è invece conservata solo come Secret lato server: non inserirla in `index.html`, in GitHub o in un messaggio.

## Protezione e fallback

- Gli endpoint `/api/ai/elevenlabs` richiedono same-origin e una sessione proprietario HMAC valida.
- Il browser invia al backend soltanto il testo da pronunciare e il token della sessione proprietario; la API key non arriva al browser.
- Se il Secret manca o ElevenLabs non risponde, Jarvis conserva la risposta testuale e usa temporaneamente la voce del dispositivo. La selezione JARVIS 5.2 resta salvata.
- Le chiamate di sintesi consumano l'eventuale quota o credito del tuo account ElevenLabs.
- L'integrazione Pages usa `eleven_multilingual_v2` e genera MP3; il resto della pipeline vocale resta invariato.

## Attivazione nella versione desktop Windows

La versione locale usa il server Python già incluso. In un nuovo Prompt dei comandi imposta la chiave come variabile ambiente (non dentro `index.html`):

```bat
setx ELEVENLABS_API_KEY "INCOLLA_LA_TUA_API_KEY"
```

Facoltativamente puoi anche impostare un Voice ID diverso:

```bat
setx ELEVENLABS_VOICE_ID "r8oz8HHD1IKAxRpCP7re"
```

Chiudi tutte le finestre del Prompt dei comandi, riapri `AVVIA-JARVIS.bat`, accedi al profilo locale e seleziona JARVIS 5.2. La variabile viene letta dal processo del server all'avvio.

## Pubblicazione

Mantieni `public` come directory di output e `functions/` alla radice del repository. Sostituisci i file dello ZIP nel repository, pubblica su `main` e attendi il deploy automatico di Cloudflare Pages. Non sono necessarie migrazioni D1 o nuove dipendenze npm.

## Verifiche

Esegui `npm test`, `npm run check:js` e `npm run check:pages`. I test della Pages Function simulano le risposte ElevenLabs: non effettuano chiamate reali e non possono verificare la validità della tua API key o la quota del tuo account.


## Aggiornamento del Voice ID

Questa versione usa come voce predefinita il nuovo Voice ID selezionato: `r8oz8HHD1IKAxRpCP7re`. Se avevi già impostato `ELEVENLABS_VOICE_ID` su Cloudflare o su Windows, aggiorna quel valore con il nuovo ID oppure rimuovi l'override per usare il valore predefinito incluso nel progetto.
