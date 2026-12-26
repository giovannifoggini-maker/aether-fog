# JARVIS PRIME 5.29.8 — MOBILE VOICE FIX

## Ambito

Questa release corregge solo riconoscimento e attivazione vocale su telefono. Non modifica identità, ruoli, account Giovanni/Greg, password, token, permessi, reparti FOG, tema ambrato, moduli 3D/circuiti o ottimizzazione dispositivo.

## Correzioni

1. **Avvio nel tap originale:** nei browser mobili che espongono `SpeechRecognition`, JARVIS chiama `start()` immediatamente dal pulsante di attivazione, prima di attendere profili AI o richieste di rete.
2. **Recupero dal servizio mobile:** due errori `network` consecutivi attivano automaticamente la modalità `TOCCA PER PARLARE`. Un risultato riconosciuto azzera il contatore; il servizio non resta in un ciclo di riavvii infiniti.
3. **Fallback immediato:** quando `SpeechRecognition` manca o non funziona, il primo tocco richiede il microfono e avvia `MediaRecorder` appena il permesso è concesso. La registrazione non aspetta il caricamento del provider AI o una richiesta di verifica STT.
4. **Audio iOS:** il contesto audio per il rilevamento del silenzio viene sbloccato già durante il gesto del tocco e riutilizzato dopo l'apertura del microfono.
5. **Invio:** il fallback rileva il parlato e invia dopo 1,25 secondi di silenzio; il secondo tocco invia subito. Limite massimo di acquisizione: 20 secondi. Se il VAD non è disponibile, resta possibile il secondo tocco manuale.
6. **Ritorno in primo piano:** il riconoscimento nativo viene ripristinato quando la pagina torna visibile e attiva.

## Trascrizione nel fallback

Quando il profilo STT contiene una chiave valida OpenAI, Groq o Gemini, viene usato quel provider. Se il profilo chat è AI Horde, locale o un altro provider senza STT compatibile, il fallback usa il binding opzionale Cloudflare Workers AI con il modello `@cf/openai/whisper-large-v3-turbo`.

Per configurare il fallback Cloudflare:

1. Aprire Cloudflare Dashboard → **Workers & Pages** → progetto Pages `jarvis-6c5`.
2. Aprire **Settings → Bindings → Add → Workers AI**.
3. Impostare **Variable name: `AI`**.
4. Salvare e ridistribuire il progetto.

È un binding, non un Secret. Non richiede una migrazione D1 o la modifica delle password degli account. La documentazione Cloudflare Pages indica che il binding Workers AI è disponibile nelle Pages Functions dopo il redeploy.

### Quota e costi

Workers AI include una quota Free di 10.000 Neurons al giorno. Quando la quota giornaliera è esaurita, il piano Free rifiuta ulteriori richieste fino al reset; sui piani Paid l'uso oltre la quota gratuita è fatturato secondo il consumo. Controllare il pannello Workers AI prima di abilitarlo per un uso frequente.

## Privacy audio

Il fallback acquisisce audio solo dopo il tocco esplicito sul pulsante. Il contenuto viene inviato al provider STT selezionato per la trascrizione; JARVIS non salva un archivio permanente di registrazioni audio. Evitare di dettare dati personali o riservati.

## Limiti browser

`SpeechRecognition` non è disponibile in modo uniforme in tutti i browser. La parola di attivazione continua funziona solo mentre il browser mantiene il servizio nativo attivo e la pagina è in primo piano; non viene promessa l'attivazione con schermo bloccato o app in background. Nei browser incompatibili, `TOCCA PER PARLARE` è la modalità di riserva affidabile.

## Test eseguiti

- 433 test Python superati.
- 126 test Node superati.
- Sintassi JavaScript, script inline e modulo 3D superati.
- Compilazione Python superata.
- Controllo Cloudflare Pages superato: 18 asset sincronizzati.
- Test specifici: avvio SpeechRecognition prima delle richieste di rete; recupero dopo errori di rete ripetuti; registrazione avviata senza attese di profilo/API; VAD e fallback; endpoint Whisper e binding mancante; richieste cross-origin rifiutate.

## Installazione

Pubblicare il contenuto dello ZIP completo su Cloudflare Pages. Configurare il binding `AI` solo se si desidera il fallback Whisper e non si dispone già di un provider STT compatibile. Nessun nuovo Secret o database migration richiesto.
