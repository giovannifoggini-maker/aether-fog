# AETHER 5.9.9 — Multi API Slots

## Nuove possibilità

- 8 slot API personalizzati, separati tra loro, oltre ai provider integrati.
- Nome libero per identificare ogni endpoint (per esempio il nome del servizio API).
- Campi separati per API key, model ID e Base URL OpenAI-compatible.
- Salvataggio delle chiavi in file DPAPI distinti su Windows; nessuna chiave viene scritta nel frontend o restituita dall'endpoint di configurazione.
- Pulsanti per salvare, testare e rimuovere soltanto lo slot selezionato.
- Gli slot restano configurati quando si seleziona un altro provider o Qwen locale.

## Provider disponibili

- OpenAI, Google Gemini, Anthropic Claude, Groq, DeepSeek e Mistral.
- Otto endpoint personalizzati aggiuntivi, più lo slot Custom legacy per compatibilità con configurazioni precedenti.

## Configurazione di uno slot personalizzato

1. Aprire **CONNESSIONE AI** e selezionare uno degli slot API personalizzati.
2. Inserire un nome, la chiave API, il Model ID e il Base URL forniti dal servizio.
3. Il Base URL deve essere un endpoint HTTP(S) senza credenziali, query o frammenti; il backend aggiunge `/chat/completions`.
4. Premere **SALVA PROVIDER**, poi **TEST CONNESSIONE**.
5. Selezionare un altro slot per configurare un secondo servizio senza sovrascrivere il primo.

L'endpoint deve essere compatibile con il formato OpenAI Chat Completions. Non tutti i servizi API sono compatibili con questo formato. Verificare sempre endpoint, modello, quote e condizioni del servizio scelto.

Le chiavi personali sono abilitate nel nodo desktop Windows locale e protette con DPAPI. Su Cloudflare Pages non vengono abilitate chiavi personali nel browser: per un deployment condiviso servirebbe una gestione server-side dei segreti.

## Verifiche

- 64 test automatici superati.
- Sintassi Python e JavaScript verificata.
- Test indipendenti per gli otto slot, endpoint, modelli e chiavi.
