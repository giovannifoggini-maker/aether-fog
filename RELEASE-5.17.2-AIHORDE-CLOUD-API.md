# AETHER / JARVIS 5.17.2 — AI Horde cloud API

## Novità
- Aggiunto AI Horde come provider cloud dedicato tramite endpoint OpenAI-compatible `https://oai.aihorde.net/v1`.
- API key inserita nella sezione CONNESSIONE AI; non è necessario aggiungere un Cloudflare Secret.
- L'applicazione invia la chiave come Bearer token e imposta `X-Title: AETHER JARVIS`.
- Desktop Windows conserva la chiave usando DPAPI; la versione web la conserva nella memoria locale del browser di quel dispositivo.
- Modello iniziale suggerito: `Qwen/Qwen3.8-Flash-Next`. I modelli disponibili e i worker online cambiano: consultare `https://oai.aihorde.net/v1/models` e scegliere un ID presente nella lista.

## Configurazione
1. Creare una chiave su `https://aihorde.net/register`. Se si crea una chiave anonima senza collegare un account, conservarla subito: il servizio dichiara che non può recuperarla.
2. In JARVIS aprire CONNESSIONE AI → MOTORE IA → AI HORDE.
3. Incollare la chiave API.
4. Lasciare il modello suggerito oppure inserire un ID attivo dalla lista ufficiale dei modelli.
5. Premere SALVA PROVIDER e poi TEST CONNESSIONE.

## Limiti da conoscere
AI Horde è un servizio volontario e gratuito. Il modello scelto deve avere worker chat online; disponibilità, coda e velocità variano. Un modello senza worker attivi può restituire `no_eligible_worker`. Non ritentare immediatamente una richiesta che segnala esito di invio sconosciuto: la richiesta potrebbe essere stata accodata già una volta.

Le condizioni pubblicate da AI Horde indicano età minima superiore a 13 anni. La privacy policy precisa che, quando la legge del paese richiede il consenso di un genitore, AI Horde può richiederlo. Verificare le condizioni applicabili prima della registrazione.
