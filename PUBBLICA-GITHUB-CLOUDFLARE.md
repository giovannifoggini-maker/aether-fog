# AETHER / FogLabs 5.14.1 — GitHub + Cloudflare Pages

Questa release è organizzata per un repository GitHub collegato a Cloudflare Pages.
La cartella `public/` contiene esclusivamente i file pubblici del sito; `functions/` resta alla radice del repository perché Pages la usa per generare le Pages Functions. I sorgenti Windows, i file BAT e il firmware PlatformIO rimangono nel repository ma non vengono pubblicati come asset statici.

## 1. Caricare il progetto su GitHub

1. Crea un repository GitHub vuoto, ad esempio `aether-foglabs`.
2. Estrai lo ZIP sul PC.
3. Carica nel repository **il contenuto** della cartella estratta, non la cartella contenitore. Devono comparire subito `public/`, `functions/`, `firmware/`, `.github/`, `package.json` e `README.txt`.
4. Fai il commit sul branch `main`.

Con Git da terminale, dalla cartella estratta:

```bash
git init
git add .
git commit -m "AETHER 5.13.1 - Cloudflare Pages"
git branch -M main
git remote add origin https://github.com/UTENTE/REPOSITORY.git
git push -u origin main
```

Sostituisci `UTENTE/REPOSITORY` con il repository effettivo.

## 2. Collegare GitHub a Cloudflare Pages

1. Apri Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages**.
2. Scegli **Connect to Git** e autorizza GitHub.
3. Seleziona il repository appena creato.
4. Imposta i valori seguenti:

| Impostazione | Valore |
|---|---|
| Framework preset | None |
| Production branch | `main` |
| Root directory | `/` (radice del repository) |
| Build command | lasciare vuoto |
| Build output directory | `public` |

5. Seleziona **Save and Deploy**.
6. Attendi il deploy e apri il dominio `*.pages.dev` generato da Cloudflare.

Le Pages Functions sono in `functions/` alla radice del progetto, non in `public/functions/`. Non spostare quella cartella. Cloudflare esegue un nuovo deploy quando fai push sul branch collegato; i branch di anteprima possono generare deploy preview separati.

## 3. Cosa funziona nella versione Cloudflare

- Interfaccia AETHER/JARVIS, impostazioni salvate nel browser e cronologia locale.
- IA locale WebLLM/WebGPU nel browser. Il primo download richiede rete, browser compatibile e memoria GPU sufficiente.
  La CSP include gli endpoint di storage Hugging Face attuali (`cas-server.xethub.hf.co`, `transfer.xethub.hf.co`, CDN AWS/GCP e LFS regionali su `hf.co`) e usa jsDelivr come percorso ESM/WASM alternativo.
- Radio e ricerca web tramite Pages Functions.
- Microfono e fotocamera del dispositivo che apre il sito, previa autorizzazione del browser.
- Sintesi vocale con le voci già offerte dal browser/dispositivo; aggiunge Gemini Natural online quando è configurato uno slot Gemini nel browser del dispositivo.
- **Flash USB diretto ESP32-S3 / LILYGO T-Embed base:** dalla pagina HTTPS di Cloudflare, su PC Windows con Chrome o Edge aggiornati, collegando la scheda via USB dati. Premi il tasto di flash e seleziona la porta quando il browser lo chiede. Il download di `esptool-js` avviene solo quando avvii il flash.

Per il Web Serial servono un contesto sicuro HTTPS, un browser desktop che supporti l'API e un'azione esplicita dell'utente per selezionare la porta. Non è previsto il flash da smartphone o dai browser privi di Web Serial.

## 4. Cosa rimane nella versione desktop Windows

- Avvio di programmi Windows e controllo dei tasti multimediali.
- Voci Windows SAPI.
- Chiavi API personalizzate protette con DPAPI e gli 8 slot API personali.
- DEV LAB con salvataggio file sul PC.
- Profili ESP32-S3 salvati localmente, archivio firmware sul PC, lettura stato e OTA su LAN/VPN privata.

Nel deployment Pages il flash USB funziona direttamente dal browser, ma il server Python desktop non è presente. Per questo la gestione dei profili remoti/OTA rimane nel launcher Windows. Non esporre l'agente OTA su Internet e non configurare port forwarding.

## 5. Memoria Cloudflare persistente (facoltativa)

Senza D1 e Access, AETHER usa la memoria locale del browser. Per una memoria associata all'identità Cloudflare:

1. Crea un database D1, ad esempio `AETHER_DB`.
2. Nel progetto Pages aggiungi il binding D1 con **Variable name / binding** `AETHER_DB` e seleziona il database.
3. Esegui lo schema `migrations/0001_memory.sql` sul database.
4. Configura una policy Cloudflare Access che protegga il dominio Pages.
5. Aggiungi le variabili Pages `CF_ACCESS_TEAM_DOMAIN` (solo hostname del team, senza `https://`) e `CF_ACCESS_AUD` (Application Audience Tag).
6. Verifica che la pagina si apra attraverso il flusso Access. Se la memoria D1 non è disponibile, l'app mantiene il fallback `localStorage` del browser.

Non inserire chiavi API o token nei file pubblici del repository. La configurazione Access/D1 è opzionale e non è richiesta per il motore IA locale.

## 6. Build firmware T-Embed da GitHub

Il workflow `.github/workflows/build-foglabs-t-embed.yml` compila il firmware FogLabs OS per il T-Embed base. Puoi avviarlo da GitHub → Actions → **Build FogLabs T-Embed firmware** → **Run workflow**. Al termine scarica l'artifact `foglabs-t-embed-firmware` con i file `.bin` prodotti da PlatformIO.

In alternativa, su Windows puoi collegare la scheda e usare `FLASH-LILYGO-T-EMBED.bat` nella versione desktop. Il firmware nel repository è per **LILYGO T-Embed base senza CC1101**; non usarlo su varianti differenti. Per un flash USB da Cloudflare seleziona i segmenti `.bin` dell'artifact e verifica gli offset riportati dal build prima di confermare.

## 7. Aggiornare il sito

Modifica i sorgenti nella root (per esempio `index.html`), aggiorna la copia pubblica `public/index.html`, poi esegui:

```bash
npm run check:pages
npm test
npm run check:python
npm run check:js
```

Il controllo `check:pages` verifica che i file web in `public/` siano sincronizzati con quelli sorgente e che le Pages Functions siano alla root. Dopo i test fai commit e push su `main`: Cloudflare pubblicherà la modifica.

## AI e voce su telefono — note aggiornate

- Per generare risposte AI su Cloudflare serve un provider con chiave API configurata sul singolo dispositivo, oppure un modello locale supportato nella versione desktop. Le chiavi non passano automaticamente dal PC al telefono.
- La voce in uscita non richiede chiavi API: AETHER usa le voci già esposte da Windows, Android, iOS o dal browser. La disponibilità e la qualità delle voci dipendono dal sistema operativo e dal browser; AETHER non scarica voci aggiuntive.
- Le voci cloud Gemini TTS sono opzionali e richiedono una chiave e quota dedicata. Se la chiave manca o la chiamata fallisce, AETHER torna alla voce del dispositivo.
- Per parlare su mobile, usa HTTPS e concedi il permesso microfono. Se il browser non espone SpeechRecognition, AETHER usa MediaRecorder e il servizio di trascrizione configurato dal provider AI. La fotocamera resta soggetta al permesso del browser.


## Voce naturale e uso da telefono — 5.14.1
Il menu mostra le 30 voci Gemini predefinite anche prima della configurazione, ma le disabilita finché non è salvata una chiave nello slot Google Gemini. La scelta JARVIS iniziale è Orus (voce maschile ferma); gli altri nomi e i descrittori seguono il catalogo ufficiale Google. Il modello TTS conversazionale selezionato è `gemini-3.8-flash-lite-tts` per ridurre la latenza.

Per il telefono: aprire il sito HTTPS, configurare un provider chat sul telefono stesso (consigliato `gemini-3.8-flash`), salvare un API key anche nello slot Gemini per la voce naturale, quindi provare Orus dal selettore. Le chiavi browser restano nel localStorage del dispositivo e non sono cifrate da AETHER: usare solo dispositivi personali e rimuoverle con DIMENTICA CHIAVE prima di cederli. Il microfono usa SpeechRecognition se disponibile; altrimenti push-to-talk con MediaRecorder e trascrizione cloud. Il wake word continuo può non essere supportato da un browser mobile.


## 8. Profili e Gmail webhook — release 5.16.1

Dopo l’animazione compare il modulo nome utente prima della dashboard. Il ruolo proprietario è verificato da Pages Functions, non dal solo localStorage. Per attivarlo e abilitare l’invio Gmail configura i Secrets `FOGLABS_OWNER_CODE`, `FOGLABS_SESSION_SECRET`, `GMAIL_WEBHOOK_URL` e `GMAIL_WEBHOOK_SECRET` seguendo `COLLEGA-GMAIL-WEBHOOK.md`.

Il codice proprietario non viene inserito nei file pubblici. La funzione Gmail accetta solo un token HMAC valido, un destinatario singolo e testo semplice; la pagina chiede una conferma esplicita prima di inviare. Le bozze e l’apertura Gmail restano disponibili senza webhook.



## Google Chat

Questa release mantiene esclusivamente il webhook in uscita `GOOGLE_CHAT_WEBHOOK_URL`: AETHER/JARVIS può pubblicare messaggi e report nello spazio collegato. Non è incluso un bot conversazionale e il sito non riceve né legge i messaggi scritti in Google Chat.
