AETHER / JARVIS PRIME 5.22.1 — PROFESSIONAL EXPANSION
==================================================

La versione corrente estende la sezione PRIME con 76 moduli e capacità, tutti restituiti dal server solo dopo la verifica della sessione proprietaria. La schermata include JARVIS Professional Mode, Prime Emergency, i laboratori tecnici e gli strumenti di intelligence. Le schede indicano in modo esplicito lo stato: integrato, base/parziale, fondamenta o in sviluppo; i moduli non implementati sono disabilitati e non presentati come funzionanti.

Tra le capacità operative aggiunte figurano ricerca trasversale negli archivi PRIME, Activity Stream locale, Trust Layer, Personal Manager D1, Agent Factory come archivio di profili agente (non esecutore autonomo), Reasoning Lab tramite provider AI configurato e Memory Graph lessicale. I comandi vocali hanno alias per i moduli; la modalità professionista sceglie in modo casuale 50/50 tra due player Spotify ufficiali. Il browser o Spotify possono richiedere Play manuale e il player può mostrare il titolo selezionato.

Sono mantenuti i laboratori della release 5.21.0: 3D Viewer con ticket proprietario, Scan Lab, QR Lab, Image Lab, PDF Lab e Converter. Per modelli GLTF/OBJ con risorse esterne occorre selezionare anche i file collegati. Le elaborazioni locali avvengono nel browser quando supportate; D1 serve per la persistenza cloud.

Per aggiornare: sostituisci i file su GitHub mantenendo functions/ nella root e public/ come output directory, fai commit su main e ricarica il sito con Ctrl+F5. Non sono richiesti nuovi Secrets o migrazioni D1. La persistenza cloud richiede il binding AETHER_DB e le migrazioni 0001_memory.sql e 0002_prime_workspace.sql già fornite nelle release precedenti.

Verifiche automatiche della release 5.22.0: 236 test Python e 8 test Node superati; controlli JS, Python e Cloudflare Pages OK. I test automatici non sostituiscono prove dal vivo su browser, microfono, Spotify, WebGL e D1 di produzione.

Google Chat resta esclusivamente un webhook in uscita per inviare messaggi e report su richiesta. Questa release non contiene un bot conversazionale Google Chat e non legge i messaggi dello spazio.

-------------------------------------------------
DOCUMENTAZIONE PRECEDENTE
-------------------------------------------------

AETHER / JARVIS PRIME 5.19.1 — ALL MODULES BASELINE
=================================================

Questa release aggiunge i workspace PRIME reali con verifica del proprietario lato server.

- Per la persistenza cloud crea/associa Cloudflare D1 con binding AETHER_DB.
- Esegui migrations/0001_memory.sql e poi migrations/0002_prime_workspace.sql.
- Pubblica i file con functions/ nella root e public/ come output directory.
- I comandi vocali PRIME sono documentati in RELEASE-5.19.1-ALL-PRIME-MODULES-VOICE.md.
- Le funzioni parziali e non ancora implementate sono elencate nel rapporto TEST-REPORT-5.19.1.txt.
- Gli altri utenti continuano a usare JARVIS Standard; PRIME richiede sessione proprietario verificata dal server.

Test automatici: 217 superati (209 Python + 8 Node). Le prove dal vivo su Cloudflare, browser, microfono e provider AI restano da completare sul deployment effettivo.

-------------------------------------------------
DOCUMENTAZIONE STORICA
-------------------------------------------------

AETHER / JARVIS PRIME 5.19.0 — OWNER WORKSPACE

RELEASE 5.19.0 — MODULI PRIME OPERATIVI
- Tutti i moduli PRIME sono accessibili soltanto al proprietario verificato dal server tramite sessione HMAC. Il solo nome visualizzato non concede i privilegi.
- Il sito resta quello pubblico AETHER/JARVIS; gli altri profili non ricevono il catalogo o le API workspace PRIME.
- Nuova Pages Function /api/owner/workspace e migrazione migrations/0002_prime_workspace.sql. Richiede D1 binding AETHER_DB.
- Moduli operativi: Agent Orchestrator (pianificazione e tracking, non esecuzione autonoma di comandi), Fog Memory, Fog Knowledge, Fog Radar, Fog Automation (allowlist di azioni), Fog Vault cifrato lato browser, Fog Backup manuale, Fog Simulator massa-molla, Fog Design SVG, Fog Network diagnostica browser/backend, Fog Watch e Fog OS dashboard.
- Moduli collegati all'app esistente: AI Core, Development Studio, 3D Viewer, Communications/Google Chat webhook in uscita, Audio, Vision, Translation e Control Room.
- Limiti: il viewer 3D non è un CAD parametrico; Design è un editor SVG leggero; Simulator include per ora un solo oscillatore; Radar restituisce risultati del motore di ricerca e non certifica le fonti; Memory/Knowledge/Automation/Vault/Backup cloud richiedono D1; Control Room e Development Studio dipendono dal dispositivo/server locale e dai permessi del browser. FOG CAD LAB avanzato è pianificato e non viene mostrato come attivo.
- Il Vault cifra nel browser con AES-GCM/PBKDF2; la password non viene inviata né salvata dal server.

INSTALLAZIONE PRIME 5.19.0
1. Sostituisci i file su GitHub mantenendo functions/ nella root e public/ come output.
2. Crea un database D1, esegui migrations/0001_memory.sql e migrations/0002_prime_workspace.sql in quest'ordine.
3. Associa il binding AETHER_DB in Pages → Settings → Functions → D1 database bindings.
4. Pubblica main e verifica FOG WATCH. Non rigenerare i Secrets owner già configurati.
5. Esegui npm test, npm run check:js, npm run check:python e npm run check:pages. Le verifiche automatiche non sostituiscono il test sul deployment e sul database D1 reale.

AETHER/JARVIS 5.18.0 — OWNER PRIME PRIVATE COMMAND CENTER

AETHER/JARVIS 5.18.3 — AI HORDE CLOUD API + RIPRISTINO COMANDI MANUALI

AETHER/JARVIS 5.17.4 — AI HORDE CLOUD API / VOICE-FIRST / INVIO DOPO 1 SECONDO / GOOGLE CHAT


STORICO RELEASE 5.18.3 — FLUSSO VOCALE PRINCIPALE, INVIO DOPO 1 SECONDO, INVIO DIRETTO DEI REPORT GOOGLE CHAT SU COMANDO VOCALE
- Barra dei moduli con comandi manuali di riserva sempre visibili; resta disponibile anche l’apertura vocale dei pannelli principali.
- Chat testuale spostata in un pannello di riserva; avvio/arresto, profilo e connessione AI restano controlli manuali essenziali.
- Rilevamento pausa vocale impostato a 1000 ms. La latenza percepita dipende comunque dal browser/servizio SpeechRecognition.
- Invio report Google Chat: il comando vocale esplicito pubblica direttamente l’ultimo report, senza secondo click; il pulsante manuale resta disponibile con conferma visiva.
- L’uscita vocale funziona senza chiavi API, account o download: usa SpeechSynthesis e le voci già presenti in Windows, Android o iOS.
- Priorità automatica alle voci italiane Natural/Neural già esposte dal dispositivo, poi alle voci maschili italiane riconoscibili e infine alla migliore voce italiana disponibile. La qualità dipende dal catalogo vocale già presente nel sistema.
- Provider cloud gratuito AI Horde aggiunto: inserire la chiave nel pannello CONNESSIONE AI. Endpoint OpenAI-compatible; modello predefinito Qwen/Qwen3.8-Flash-Next. La disponibilità dipende dai worker volontari e dalla coda. Ollama resta un percorso locale facoltativo su Windows.
- Nessuna ricerca web parte in automatico. Per avviarla usare “avvia ricerca” seguito dall’argomento, oppure inviare “avvia ricerca” e poi l’argomento nel messaggio successivo. “annulla ricerca” disattiva la modalità.
- Le risposte chat non usano streaming progressivo per impostazione predefinita; una sola risposta AI può essere generata alla volta. Cronologia e token hanno limiti moderati per ridurre i picchi di memoria, soprattutto su telefono.
- La voce legge il testo senza chiavi. Su Windows locale, il modello Qwen 3 viene installato tramite INSTALLA-AGENTE-IA.bat e scaricato dal pannello CONNESSIONE AI; non richiede API key. La pagina Cloudflare e i telefoni non possono usare l’agente Ollama locale del PC. WebGPU resta un percorso alternativo quando compatibile.
- L’ingresso vocale (microfono/trascrizione) è distinto dall’uscita vocale e può richiedere un browser con SpeechRecognition o un provider di trascrizione.
- Vedi RELEASE-5.17.1-OLLAMA-AGENT-RESTORE.md per i passaggi di installazione e caricamento dell’agente AI; le note delle versioni precedenti restano archiviate.

DEPLOY WEB
- La cartella public/ contiene soltanto gli asset pubblici del sito.
- functions/ resta alla radice del repository per Cloudflare Pages Functions.
- Per pubblicare consulta PUBBLICA-GITHUB-CLOUDFLARE.md: Framework None, comando build vuoto, output directory public.
- Il flash USB del T-Embed base può essere avviato dal dominio HTTPS Cloudflare su Chrome/Edge desktop compatibili; il server Python locale non è necessario per il flash seriale.
- Profili ESP32 remoti, archivio locale e OTA su LAN/VPN restano disponibili nel launcher Windows. La versione Cloudflare non espone l'agente OTA su Internet.
- GitHub Actions include il workflow Build FogLabs T-Embed firmware per compilare e scaricare i file BIN come artifact.

FOGLABS OS — LILYGO T-EMBED BASE
- Aggiunta una build firmware originale FogLabs per il T-Embed base (non compatibile con la variante CC1101).
- Uscita display ST7789V 320×170, menu a encoder, stato Wi-Fi configurato, info ESP32-S3 e demo corona APA102 a 7 LED.
- Il firmware non esegue scansioni Wi-Fi, non contiene funzioni radio offensive, automazioni USB-HID o GPIO arbitrari.
- Collegamento AETHER opzionale: stato autenticato, riavvio esplicito e OTA con SHA-256; GPIO sempre disabilitati.
- Build e flash USB avviabili con un solo file: FLASH-LILYGO-T-EMBED.bat nella cartella principale. Al primo avvio può chiedere conferma per installare PlatformIO; poi richiede la porta COM. La configurazione Wi-Fi/token per OTA è facoltativa. PlatformIO serve solo a compilare il firmware; nessun componente vocale aggiuntivo viene installato.
- AETHER ESP32-S3 Control Center ora include PREPARA PROFILO T-EMBED (16 MB / QIO / 80 MHz) con offset dei segmenti.
- Non è incluso un BIN precompilato: la build si genera sul PC Windows e va verificata sulla revisione fisica della scheda.


PROFILO ASSISTENTE
- Italiano medio-alto, professionale e coerente.
- Forma vocativa “Signore” con virgola corretta, senza ripeterla inutilmente.
- Spaziatura, paragrafi ed elenchi leggibili; nessuno spazio prima della punteggiatura.
- Ragionamento strutturato, attenzione a tutti i vincoli e dichiarazione esplicita di incertezze.
- Le azioni hardware vengono dichiarate concluse solo dopo conferma reale dal dispositivo.

ESP32-S3 / SALVATAGGIO / CONTROLLO
- Profili delle schede salvati localmente; token protetti con Windows DPAPI.
- Stato remoto: chip, IP, Wi-Fi RSSI, uptime, heap, versione firmware e GPIO consentiti.
- Archivio firmware .bin con dimensione e SHA-256, salvato in LOCALAPPDATA\FogLabs\AETHER\esp32-firmware.
- GPIO HIGH/LOW solo dopo conferma esplicita e solo se autorizzato nell'allowlist del firmware.
- OTA remoto autenticato con token Bearer e verifica SHA-256. È richiesto l'agente AETHER già installato e una tabella partizioni con due slot OTA.
- Flash USB via Web Serial ed esptool-js 0.7.1, caricato solo al clic; supporta più segmenti .bin con offset e controlla che il chip sia ESP32-S3.
- L'elenco schede, l'elenco firmware e la lettura stato sono ora implementati anche lato server.

INSTALLAZIONE AGENTE ESP32-S3
- Sorgenti e tabella partizioni sono in firmware\ESP32S3_AETHER_AGENT.
- Il progetto PlatformIO segue il profilo LILYGO T-Embed del repository ufficiale (board lilygo-t-display-s3), flash 16 MB, QIO 80 MHz e USB CDC, con tabella personalizzata a due slot OTA. Per T-Embed il riferimento ufficiale indica ESP32S3 Dev Module, flash 16 MB, QIO 80 MHz e PSRAM OPI; l'agente non usa le periferiche integrate.
- Copia include\secrets.example.h in include\secrets.h; genera un token privato con GENERATE-TOKEN.ps1 e inseriscilo nel firmware e nel profilo AETHER.
- Compila con PlatformIO usando BUILD-FIRMWARE.bat. AETHER non include un compilatore e non ha prodotto un binario precompilato.
- Prima installazione USB: usa i .bin e gli offset indicati dal log della build. Un app.bin singolo non sostituisce bootloader e tabella partizioni.
- Dopo l'installazione, associa IP LAN/VPN e token da ESP32-S3 in AETHER; verifica con LEGGI STATO.

RETE E SICUREZZA
- Il server desktop AETHER resta su 127.0.0.1; il controllo remoto scheda funziona dal PC host quando questo può raggiungere l'ESP32 sulla LAN o VPN privata.
- Non creare port forwarding e non esporre OTA su Internet. L'agente usa HTTP sulla rete privata: per attraversare reti diverse usa una VPN attendibile.
- GPIO resta disabilitato per default. Verifica lo schema della revisione hardware e non abilitare pin usati da display, audio, encoder, SD, USB o memoria.
- OTA può riavviare la scheda; non scollegare l'alimentazione durante l'aggiornamento.

LIMITI VERIFICATI
- Nessun binario ESP32 già compilato è incluso: PlatformIO non è presente nell'ambiente di preparazione.
- Nessun flash USB o OTA fisico è stato eseguito. Il codice server e i test software non sostituiscono la verifica sulla scheda reale.
- Il profilo generico ESP32-S3 16 MB va confrontato con modello e revisione della tua scheda prima di flashare.

INSTALLA.bat, start.bat e AVVIA-JARVIS.bat avviano la versione applicativa 5.17.1. FLASH-LILYGO-T-EMBED.bat resta dedicato al firmware FogLabs OS T-Embed 5.12.0.

================================================

AETHER 5.10.5 — FOGLABS / WEBLLM MODEL RELOAD FIX

FIX ERRORE DI AVVIO IA LOCALE
- Tutti i contenuti di sistema (prompt principale, memoria richiamata e contesto temporale) vengono uniti in un unico messaggio system all'indice 0.
- La cronologia conserva l'ordine dei turni utente/assistente senza inserire altri messaggi system nel mezzo.
- Il server desktop applica la stessa normalizzazione agli slot API remoti.
- Risolve l'errore WebLLM: “System prompt should always be the first message in messages”.

================================================

AETHER 5.10.3 — FOGLABS / WINDOWS AI DOWNLOAD FIX

SLOT API 5.10.2
- Aggiunti 8 slot API personalizzati indipendenti, oltre ai provider OpenAI, Gemini, Anthropic, Groq, DeepSeek e Mistral.
- Ogni slot personalizzato ha un nome modificabile, Base URL OpenAI-compatible, Model ID e chiave API propri.
- I dati degli slot non si sovrascrivono passando da un provider all'altro; ogni chiave è salvata in un file separato protetto con Windows DPAPI.
- Le chiavi non sono restituite all'interfaccia e non vengono incluse nei file del progetto. I campi partono vuoti.
- Ogni endpoint personalizzato deve supportare il formato OpenAI Chat Completions (`/chat/completions`).
- Disponibili salva, test connessione e rimozione indipendente di ciascuno slot. Llama 3.2 locale resta disponibile senza API.

================================================

AETHER 5.10.3 — FOGLABS / WINDOWS AI DOWNLOAD FIX

VOCE 5.10.3 — PRIORITÀ NATURAL / ONLINE
- La velocità segue il profilo vocale selezionato (cinematico/naturale/dinamico) senza accelerazione forzata; intonazione neutra.
- L’uscita vocale usa soltanto le voci già disponibili in Windows SAPI o nel browser.
- Nessun pacchetto TTS, motore neurale o voce aggiuntiva viene scaricato o installato.
- Se il motore scelto non risponde, AETHER segnala l’errore invece di cambiare voce in silenzio.
- La selezione Windows SAPI viene usata solo quando è stata rilevata una voce italiana abilitata.

================================================

PANORAMICA

AETHER è un assistente vocale con interfaccia JARVIS tecnica, motore IA locale, memoria conversazioni, comandi vocali, traduzione parlata a frasi, riconoscimento di oggetti tramite fotocamera e strumenti integrati.

INTERFACCIA JARVIS 5.9.8

- Schermata completa su nero puro: rimossi i vecchi fondali a griglia, gradienti blu/navy e pannelli sovrapposti.
- Il reattore centrale è una sfera piena e luminosa disegnata in Canvas 2D, con circa 760 particelle esterne, 280 interne, 8 stringhe/filamenti orbitanti, scintille e un nucleo energetico centrale.
- Nessuna immagine statica viene usata come base o sfondo del reattore; l'animazione continua dopo lo startup.
- Durante l'ascolto il reattore passa al verde; negli altri stati mantiene il colore ambrato.
- Un solo reattore procedurale visibile, generato in tempo reale da Canvas 2D.
- Pannelli laterali ridotti a informazioni tecniche essenziali; controlli vocali avanzati chiusi in un pannello espandibile.
- Barra strumenti superiore compatta e layout adattivo per schermi piccoli.
- Nessun volto, avatar umanoide, arcobaleno o WebGL.

MOTORE IA LOCALE

- AETHER usa Llama 3.2 tramite WebLLM 0.2.86 e WebGPU in locale oppure un provider API selezionabile dal pannello CONNESSIONE AI.
- Modello predefinito: Llama 3.2 1B Instruct q4f32_1 (circa 1,13 GB di memoria GPU stimata), scelto per compatibilità più ampia e avvio rapido.
- Modello più potente selezionabile: Llama 3.2 3B q4f32_1 (circa 2,95 GB di memoria GPU stimata). La capacità e la velocità dipendono dal dispositivo.
- Llama 3.2 locale non richiede chiavi API. In alternativa sono disponibili slot separati per OpenAI/GPT, Gemini, Anthropic/Claude, Groq, DeepSeek, Mistral e un endpoint OpenAI-compatible personalizzato; tutti i campi API partono vuoti.
- Il primo avvio scarica la libreria e i pesi del modello. Il download richiede Internet e può richiedere tempo; il browser può mantenere i pesi nella cache per gli avvii successivi.
- Requisiti: browser aggiornato con WebGPU attivo, GPU compatibile e memoria sufficiente. Chrome/Edge recenti sono consigliati. Se WebGPU non è disponibile, l'inferenza locale non può avviarsi su quel browser/dispositivo.
- Chat, DEV LAB e traduzione usano il motore attualmente selezionato. Llama 3.2 WebGPU è l’opzione locale predefinita; quando selezioni un provider API remoto, le richieste inviate a Chat/DEV LAB/traduzione vengono elaborate da quel provider. Con Llama 3.2 locale selezionato, l’inferenza resta sul dispositivo.
- La pagina scarica la libreria WebLLM e il modello da CDN/repository pubblici. Non è quindi garantito un avvio completamente offline al primo accesso o dopo la pulizia della cache.

SLOT PROVIDER API

- Apri CONNESSIONE AI e seleziona il provider desiderato; il campo chiave e il modello sono vuoti finché non li configuri. Gli slot sono indipendenti: puoi salvare più provider e cambiare motore senza sovrascrivere le altre chiavi.
- Sul PC Windows le chiavi vengono salvate con Windows DPAPI in file separati per provider, sotto %LOCALAPPDATA%\FogLabs\AETHER; il browser riceve solo lo stato configurato, mai il segreto.
- Per usare un provider inserisci la sua API key e il suo model ID, premi SALVA PROVIDER e TEST CONNESSIONE. Per il provider Custom inserisci anche il Base URL OpenAI-compatible. RIMUOVI CHIAVE elimina solo lo slot selezionato.
- L’API OpenAI è distinta dall’abbonamento ChatGPT. I servizi esterni possono avere quote, costi e condizioni d’età del titolare dell’account. Non inserire mai le chiavi in un deployment pubblico o nel JavaScript; la gestione delle chiavi è abilitata soltanto nel server locale Windows.

FUNZIONI VOCALI

- Parla con AETHER dopo aver premuto ATTIVA JARVIS. La voce di risposta viene scelta tra le voci già presenti in Windows o nel browser. Puoi selezionarla nel pannello CAMBIA VOCE.
- Comandi esemplificativi: “Apri Google”, “Apri Gmail”, “Apri WhatsApp”, “Cerca su Google ...”, “Apri Radio”, “Apri DEV LAB”, “Apri strumenti”, “Apri videocamera”, “Apri traduzione” oppure “Apri nome applicazione”.
- L'apertura di programmi installati è disponibile soltanto nella versione Windows locale, dopo aver abilitato il controllo dispositivo in STRUMENTI. AETHER cerca collegamenti nel Menu Start e non esegue comandi di shell generici.
- Cloudflare/browser non possono avviare programmi installati sul PC dell'utente.
- Su Windows locale AETHER usa la voce selezionata tra quelle già presenti in Windows SAPI; se non ne trova una compatibile usa le voci già disponibili nel browser. Premi PROVA USCITA AUDIO per verificare la riproduzione. Il riconoscimento resta basato su Web Speech e può essere elaborato dal servizio online del browser.
- Se non è presente una voce italiana, AETHER non scarica né installa componenti: usa un'altra voce già esposta dal browser/dispositivo oppure l'uscita vocale disponibile nel sistema. Controlla che l'uscita audio predefinita e il volume non siano disattivati.

TRADUZIONE VOCALE

- Puoi avviare tutto a voce: “Avvia traduzione in inglese”, “Avvia traduzione in spagnolo” oppure “Traduci in francese”. Per scegliere altre lingue apri TRADUZIONE e usa i selettori.
- Di’ “Ferma traduzione” per interrompere l'ascolto; AETHER riprende la normale attesa della parola di attivazione.
- AETHER riconosce le frasi, le traduce con Llama 3.2 locale e legge ad alta voce la traduzione. Su Windows usa la voce di sistema già disponibile; se non disponibile usa la sintesi del browser. È un flusso frase per frase, non una traduzione simultanea parola per parola.
- Richiede microfono consentito, modello Llama 3.2 caricato e supporto SpeechRecognition nel browser.

FOTOCAMERA

- Apri CAMERA e premi AVVIA CAMERA. Il browser chiede il permesso. CAMBIA CAMERA passa tra fotocamera posteriore e frontale quando disponibili.
- COCO-SSD rileva oggetti comuni direttamente nel browser. Fotogrammi e immagini non vengono inviati al provider AI. Non effettua identificazione delle persone.

ALTRE FUNZIONI

- Google e WhatsApp vengono aperti tramite le pagine ufficiali. La rubrica resta locale; AETHER non legge le conversazioni WhatsApp.
- Le bozze email sono preparate e aperte nel servizio di posta: l'utente controlla e invia manualmente.
- La radio usa il catalogo comunitario Radio Browser. Gli stream provengono da emittenti terze e possono non essere disponibili.
- Fog Radar viene aperto tramite https://fogradar.pages.dev/.
- La versione Cloudflare esegue l'inferenza WebGPU nel browser di chi apre il sito; richiede HTTPS, un browser compatibile e un dispositivo con GPU/WebGPU.
- La memoria persistente Cloudflare D1 è facoltativa; senza D1 le conversazioni restano nella memoria di sessione del browser secondo le funzioni già disponibili.

AVVIO WINDOWS

1. Estrai l'intera ZIP in una cartella scrivibile, ad esempio Documenti\AETHER.
2. Esegui INSTALLA.bat: cerca Python 3.10+; se manca, prova a installare il Python Install Manager ufficiale tramite WinGet e il runtime 3.13.
3. INSTALLA.bat crea .venv e aggiunge il collegamento sul Desktop. Non installa pacchetti o voci TTS aggiuntivi.
4. Se WinGet non è disponibile, si apre la pagina ufficiale Python: installa Python Install Manager e riesegui INSTALLA.bat.
5. Avvia AETHER dal collegamento oppure AVVIA-JARVIS.bat.
6. Apri CONNESSIONE AI e premi SCARICA / CARICA IA LOCALE.
7. Lascia terminare il primo download. Per un PC con memoria GPU limitata resta sul modello Llama 3.2 1B; il 3B richiede circa 2,95 GB di memoria GPU stimata.
8. Per aprire programmi installati a voce, vai in STRUMENTI e abilita il controllo dispositivo limitato.

CLOUDFARE PAGES

Segui PUBBLICA-GITHUB-CLOUDFLARE.md. Non è richiesto alcun binding AI o Secret per il motore Llama 3.2. La pagina deve essere pubblicata in HTTPS per usare WebGPU. La voce locale usa Windows SAPI se già disponibile; la versione pubblicata usa le voci fornite dal browser/dispositivo. Non vengono installati motori vocali aggiuntivi. Cloudflare Access e D1 AETHER_DB sono facoltativi: senza questi servizi il motore AI locale resta accessibile e le conversazioni vengono conservate nella memoria locale del browser. Con Access + D1 puoi abilitare la memoria persistente protetta tra sessioni.

AETHER 5.10.3 — FIX DOWNLOAD IA / WINDOWS 10+
- Corretti gli ID dei modelli: le vecchie opzioni Qwen 2.5 non erano allineate al catalogo WebLLM caricato dalla CDN più recente e potevano interrompere il download.
- Libreria WebLLM fissata alla versione 0.2.86; il catalogo viene controllato prima di iniziare il download.
- Modello predefinito: Llama 3.2 1B Instruct q4f32_1-MLC; alternativa: Llama 3.2 3B q4f32_1-MLC.
- I modelli q4f32_1 non richiedono la feature WebGPU shader-f16, rendendo il percorso compatibile con un insieme più ampio di GPU.
- Download: controllo GPU, fallback tra CDN esm.run ed esm.sh, progress callback, messaggi di errore più chiari e riuso della cache browser. La richiesta di storage persistente viene tentata quando supportata.
- Compatibilità OS: Windows 10 aggiornato e Windows 11, con Edge/Chrome aggiornati e GPU/driver che espongono WebGPU. Non è possibile garantire l'IA locale WebGPU su PC senza GPU compatibile; in quel caso serve un provider API configurato.
- Llama 3.2 supporta ufficialmente l'italiano; il modello 1B usa circa 1,13 GB di VRAM stimata e il 3B circa 2,95 GB secondo il catalogo WebLLM.
- Nessun componente vocale aggiuntivo viene installato. Python resta necessario soltanto per il server desktop locale.

FILE IMPORTANTI

- AVVIA-JARVIS.bat: avvio Windows.
- server.py / launcher.py: server e launcher locali.
- functions/: API Cloudflare Pages per prompt e memoria.
- migrations/0001_memory.sql: tabella D1 della memoria.
- PUBBLICA-GITHUB-CLOUDFLARE.md: procedura di deploy.
- TEST-REPORT.txt: verifiche automatiche eseguite e relativi limiti.


AVVIO CINEMATICO JARVIS 5.10.2
- All'apertura parte una sequenza autonoma con nucleo sferico di particelle oro/ambra, anelli HUD, indicatori e barre di inizializzazione.
- Dopo la sequenza del nucleo, l'HUD sfuma mentre intestazione, pannelli laterali e nucleo entrano in scena; i pulsanti si assemblano e scattano nelle posizioni definitive con animazione a cascata visibile.
- La sequenza è disegnata in Canvas 2D senza immagini o dipendenze esterne; puoi saltarla con INVIO, ESC, SPAZIO o clic.
- L'animazione viene riprodotta a ogni avvio/ricaricamento della pagina. Su dispositivi con preferenza per movimento ridotto usa una versione abbreviata.


AUDIO INPUT / OUTPUT 5.10.2
- INGRESSO: ATTIVA JARVIS richiede il permesso microfono; TEST INGRESSO MICROFONO misura il segnale per tre secondi senza inviare audio a un file.
- RICONOSCIMENTO: usa SpeechRecognition del browser Chrome/Edge; la disponibilità e l'elaborazione possono dipendere dal servizio vocale del browser e dalla connessione Internet.
- USCITA WINDOWS: Edge viene preferito perché può esporre voci Microsoft Natural/Online già disponibili tramite SpeechSynthesis. Se non sono presenti, AETHER usa le voci già disponibili in Windows SAPI o nel browser. Nessun pacchetto vocale aggiuntivo viene installato.
- USCITA WEB: la versione online usa SpeechSynthesis del browser.
- VOLUME USCITA: regolabile dal pannello centrale e salvato localmente nel browser.
- PROVA USCITA AUDIO verifica la riproduzione; TEST INGRESSO MICROFONO verifica il segnale in ingresso.
- Nessuna registrazione audio viene salvata su disco.


AETHER 5.10.3 — VOCE NATURALE SENZA INSTALLAZIONI AGGIUNTIVE

Su Windows AETHER apre Microsoft Edge prima di Chrome, perché Edge può esporre voci Microsoft Natural/Online già disponibili tramite SpeechSynthesis. Il selettore distingue queste voci dalle voci Windows SAPI classiche. In modalità Automatica vengono preferite le voci italiane Natural/Neural/Online se il browser le espone; altrimenti vengono usate le voci già presenti in Windows o nel browser.

Importante: la disponibilità delle voci Natural/Online dipende dal dispositivo, dalla versione del browser, dalla connessione e dalle voci che il browser espone. AETHER non scarica o installa voci aggiuntive. Se non è presente una voce naturale italiana, la qualità resta limitata alle voci standard già disponibili.

- La voce viene scelta esclusivamente tra quelle già installate in Windows o già disponibili nel browser.
- Il launcher e INSTALLA.bat non eseguono pip install per componenti vocali; il pacchetto Python Edge-TTS è stato rimosso. Resta disponibile la sintesi Natural/Online integrata in Microsoft Edge, se il browser la espone.
- Il cambio voce resta nel pannello CAMBIA VOCE e PROVA USCITA AUDIO usa il motore selezionato.
- Llama 3.2 1B è predefinito per ridurre la latenza; 3B resta disponibile. Il modello viene precaricato quando si attiva JARVIS.
- Wake word: dopo ATTIVA JARVIS il microfono resta in ascolto della sola parola «Jarvis». Solo dopo il wake word AETHER passa immediatamente in acquisizione, senza attendere una frase di conferma; quando rileva 1 secondo di silenzio (soglia configurata; la rete di riconoscimento può aggiungere latenza) mostra la trascrizione completa e la invia automaticamente al modello. Il reattore diventa verde durante l’acquisizione e torna ambrato negli altri stati.
- Il nucleo ambrato continua a ruotare dopo lo startup: sfera di particelle piena e stringhe orbitali generate da zero in Canvas 2D; niente WebGL, Three.js o immagini statiche. Il colore passa al verde intenso solo durante LISTENING.
- La sintesi vocale di sistema non richiede un download aggiuntivo. Il modello Llama 3.2 richiede il download iniziale separato.


RICERCA WEB E QUALITÀ DELLE RISPOSTE 5.10.2
- Per domande informative, interrogative o richieste di verifica, la versione locale prova a recuperare fino a cinque risultati web da DuckDuckGo HTML; se non trova risultati usa la ricerca dell’API Wikipedia italiana come ripiego.
- I risultati, gli estratti e gli URL vengono passati a Llama 3.2 come contesto esterno non attendibile. AETHER deve citare soltanto le fonti effettivamente recuperate e indicare quando non bastano o sono in conflitto.
- I link consultati vengono mostrati sotto la risposta. Se la ricerca non è disponibile, AETHER deve dichiarare che non ha verificato online e non inventare fonti. La ricerca web è disponibile sulla versione Windows locale e su Cloudflare Pages, richiede Internet e invia la query a DuckDuckGo (con ripiego su Wikipedia italiana).
- AVVIA-JARVIS apre l’interfaccia HTML in Microsoft Edge se installato; Google Chrome è il ripiego per consentire l’uso delle voci Natural/Online di Edge quando disponibili. La pagina viene servita da localhost, non aperta come file://, così microfono, memoria e WebGPU funzionano nel contesto corretto.


AETHER 5.10.3 — WAKE RAPIDO
- La parola di attivazione «Jarvis» avvia subito la cattura e rende verde il nucleo. Un breve tono non verbale conferma l’attivazione; non viene riprodotta una frase che ritarderebbe la registrazione del comando.
- Dopo 1 secondo senza parlato, AETHER mostra la trascrizione e la invia al motore AI; il tempo reale percepito dipende anche dal browser. Per le domande fattuali brevi include anche formulazioni come «cos’è», «chi è», «cosa significa» e «quanto costa» nella ricerca automatica.

REATTORE JARVIS 5.9.8 — SFERA PLASMA CON STRINGHE ORBITALI
- Startup e schermata principale sono disegnati in Canvas 2D, senza PNG, GIF o foto statiche.
- Nucleo sferico ambrato più pieno e leggibile, avvolto da stringhe luminose che orbitano su piani diversi; particelle interne/esterne, scintille e archi centrali restano in movimento.
- Il reattore resta in movimento dopo lo startup; reagisce al livello audio e diventa verde durante l'ascolto.
- Non usa WebGL, Three.js o una scena 3D pesante.


INSTALLAZIONE WINDOWS 5.10.2
- INSTALLA.bat cerca Python 3.10+; se manca, prova a installare il Python Install Manager ufficiale tramite WinGet e poi il runtime Python 3.13.
- Crea .venv nella cartella AETHER e crea il collegamento sul Desktop. Non installa Edge TTS né altri componenti vocali.
- Se WinGet non è disponibile o l'installazione automatica viene bloccata, apre python.org: installa Python Install Manager e riesegui INSTALLA.bat.
- start.bat usa prima .venv\Scripts\python.exe; se non esiste prova Python di sistema. Non richiede privilegi amministratore per l'app.

REATTORE 5.9.8
- Il renderer principale usa un solo loop Canvas 2D e disegna una sfera piena, non una gabbia vuota.
- Guscio di circa 760 particelle su desktop, nube interna di circa 280 particelle e 8 filamenti luminosi che avvolgono la sfera su piani inclinati.
- Scintille e nucleo centrale pulsante; il colore passa al verde durante l'ascolto. Nessuna foto, GIF, WebGL o libreria 3D.


AETHER 5.10.3 — REATTORE AMBRA FLUIDO
- Ridotti i punti del guscio da 2.100 a 760 sul desktop standard e da 1.120 a 390 su mobile.
- Ridotte le particelle interne da 920 a 280 desktop e da 480 a 150 mobile.
- Filamenti orbitali ridotti da 16 a 8 e campionamento delle linee da 168 a 88 segmenti.
- Eliminati i passaggi di sfocatura per singola stringa e il compositing additivo che rendeva il nucleo troppo luminoso.
- Colori ambra più morbidi, nucleo centrale meno bianco e risposta audio meno aggressiva.
- DPR del canvas limitato a 1.25 desktop, 1.05 mobile e 1.0 su dispositivi con poca memoria.
- Buffer dei gruppi particellari riutilizzati tra i frame, matrice di rotazione calcolata una sola volta per frame e aggiornamento dei meter DOM a frame alternati.
- Animazione sospesa quando la scheda è nascosta.


CORREZIONE SELEZIONE VOCI (VOICE PATCH)
- Nel menu VOCE DI SISTEMA vengono mostrate tutte le voci italiane rilevate dal browser o da Windows SAPI.
- La selezione manuale viene salvata nel browser e usata anche dal pulsante PROVA USCITA AUDIO.
- Nella versione Windows locale, viene usata la voce SAPI selezionata se già presente nel sistema; non è previsto un motore vocale aggiuntivo.
- Il menu VOCE DI SISTEMA mostra esclusivamente le voci italiane già disponibili in Windows o nel browser.
- Nella versione pubblicata su Cloudflare Pages, la selezione usa le voci italiane fornite dal browser/dispositivo.


FIX 5.10.3 — DOWNLOAD IA LOCALE
La Content Security Policy del server locale ora consente raw.githubusercontent.com,
dominio usato dal catalogo WebLLM per scaricare le librerie WASM dei modelli.
La configurazione Cloudflare aveva già questo dominio autorizzato.
Se il download fallisce ancora, l'interfaccia mostra il dettaglio tecnico invece
di nasconderlo dietro un messaggio generico.


AETHER 5.10.5 — WEBLLM MODEL LOAD / READY FIX
- Inizializzazione del motore tramite MLCEngine e chiamata esplicita await engine.reload(modelId), come previsto dall'API WebLLM.
- Verifica che il motore esponga chat.completions.create prima di dichiarare il modello pronto.
- Se WebLLM segnala che il modello non risulta caricato, AETHER esegue un singolo reload del modello selezionato e riprova la richiesta una volta.
- Il test connessione locale usa lo stesso percorso di inferenza e include un messaggio system iniziale.
- Nessun modello o runtime alternativo viene installato; restano invariati i modelli Llama 3.2 1B/3B e la cache del browser.


AETHER/JARVIS 5.14.1 — MOBILE AI / NATURAL VOICE FIX
- Le credenziali API cloud e il provider attivo sul deployment Pages sono salvati in localStorage per dispositivo; migrazione automatica dalle vecchie chiavi sessionStorage v1. Non vengono sincronizzati tra PC e telefono. L'utente deve configurare una chiave nel browser di ogni dispositivo. Le chiavi browser non sono cifrate da AETHER: usa solo dispositivi personali e rimuovile con DIMENTICA CHIAVE.
- Su dispositivi mobili WebGPU locale viene disabilitato esplicitamente; se è presente uno slot cloud salvato viene selezionato al posto del modello locale. Senza uno slot configurato l'app apre le istruzioni invece di tentare un download LLM locale sul telefono.
- Chat Gemini Cloudflare usa streaming SSE; livello di ragionamento LOW in RAPIDA, MEDIUM in NORMALE e HIGH in FOCUS/MASSIMA. Modello consigliato: gemini-3.8-flash, configurato dall'utente.
- Sintesi vocale Gemini Natural usa il modello gemini-3.8-flash-lite-tts. Il catalogo selezionabile include 30 voci predefinite, più eventuali voci estese italiane restituite dall'API. Il catalogo delle 30 voci predefinite è visibile anche senza chiave; le voci Gemini si attivano dopo aver salvato la chiave. Preselezione Orus, voce maschile ferma, quando Gemini è configurato. È necessaria una chiave Gemini salvata in uno slot Gemini (può restare inattivo mentre la chat usa un altro provider). Le richieste TTS possono consumare quota e avere costi.
- Restano disponibili le voci realmente esposte da Edge/Windows/browser; non vengono inventate etichette Windows non presenti sul dispositivo.
- Su iOS/Android, il microfono usa SpeechRecognition se disponibile oppure MediaRecorder + trascrizione cloud su OpenAI, Groq o Gemini. Per microfono/camera serve HTTPS e permesso esplicito. La riproduzione vocale viene sbloccata dal gesto dell'utente per i browser mobili.
- La voce naturale Gemini è un servizio cloud; senza chiave Gemini vengono usate soltanto le voci presenti nel dispositivo.


## VERSIONE 5.14.1 — CORREZIONI VOCE E MOBILE
- Catalogo Gemini di 30 voci predefinite sempre visibile. Senza chiave le opzioni sono disabilitate e il menu spiega come attivarle, evitando errori al primo avvio.
- Voci maschili ufficiali raggruppate per prime; Orus è la selezione iniziale JARVIS (timbro fermo). Charon, Algieba, Algenib, Iapetus, Rasalgethi e altre voci sono disponibili. Non vengono inventati nomi di voci Windows.
- Gemini TTS usa `gemini-3.8-flash-lite-tts`, progettato per una minore latenza nei flussi conversazionali. Frasi vocali mobile suddivise in blocchi più contenuti.
- Profilo vocale maschile applicato soltanto alle voci maschili; le voci femminili non ricevono istruzioni vocali in conflitto.
- Sui telefoni il pannello distingue riconoscimento vocale browser e push-to-talk con registrazione/trascrizione cloud. L'attivazione continua con parola di risveglio non è garantita da tutti i browser mobili.
- Per usare il TTS Gemini serve una chiave nel profilo Gemini del browser in uso. Le chiavi sul PC non vengono trasferite al telefono.


AETHER 5.16.2 — PROFILO + GMAIL WEBHOOK
Dopo l’animazione iniziale viene chiesto il nome utente. Il nome proprietario viene verificato dal server tramite FOGLABS_OWNER_CODE e sessione HMAC. Per il collegamento Gmail usa COLLEGA-GMAIL-WEBHOOK.md e il codice Apps Script in integrations/google-apps-script/Code.gs. JARVIS non invia mai in automatico: ogni email richiede pulsante di invio e conferma con destinatario, oggetto e testo.


AGENTE IA LOCALE WINDOWS — 5.17.1 (MODULO OPZIONALE)
- Esegui INSTALLA-AGENTE-IA.bat per installare Ollama dal canale ufficiale.
- Apri AETHER in versione Windows, entra in CONNESSIONE AI, verifica l’agente e scarica Qwen 3 4B o Qwen 3 1,7B.
- Premi USA COME MOTORE JARVIS per collegare il modello locale alla conversazione.
- Non sono necessarie API key, account Gemini o servizi cloud. Il modello gira sul PC.
- I comandi manuali dei moduli restano visibili e cliccabili nella barra sotto l’intestazione.


AI HORDE CLOUD API — 5.17.4
- Provider dedicato AI Horde compatibile OpenAI.
- Registrazione e API key: https://aihorde.net/register
- Endpoint: https://oai.aihorde.net/v1
- Modelli chat attivi: https://oai.aihorde.net/v1/models
- Guida: RELEASE-5.17.4-GOOGLE-CHAT-VOICE-DIRECT.md
- La disponibilità dipende da worker volontari e code; nessuna garanzia di latenza.


GOOGLE CHAT — 5.17.4
- Invia anche messaggi liberi con un comando esplicito, per esempio: «Jarvis, invia ciao a Google Chat».
- Mantiene separato l’invio dell’ultimo report di analisi.
- I messaggi vengono firmati «AETHER / JARVIS — FogLabs».


WEBGPU — ATTIVAZIONE MANUALE (5.18.3)
- JARVIS non avvia o scarica WebGPU quando attivi il microfono o pronunci “avvia ricerca”.
- Per iniziare il download apri CONNESSIONE AI e premi SCARICA / CARICA IA LOCALE.
- TEST RISPOSTA IA non scarica modelli: verifica soltanto un modello già caricato.
- Con WebGPU spento, seleziona AI HORDE o un altro provider cloud configurato per ottenere risposte AI senza download locale.
- Dettagli: RELEASE-5.18.3-WEBGPU-MANUAL-ACTIVATION.md


JARVIS PRIME — OWNER EDITION 5.18.0
- Il sito resta pubblicato normalmente su Cloudflare Pages. Gli utenti standard continuano a usare JARVIS Standard.
- Il pulsante JARVIS PRIME e il catalogo dei moduli proprietari vengono creati soltanto dopo una verifica positiva del token lato server. Il browser non considera autorevole il solo campo role in localStorage. I controlli manuali DEV LAB, ESP32-S3, Gmail e Google Chat sono nascosti ai profili standard e le relative azioni vocali richiedono la verifica proprietario.
- Le Pages Functions /api/owner/status, /api/owner/manifest e /api/owner/health richiedono un bearer token HMAC valido, verificato con FOGLABS_SESSION_SECRET e confrontato con FOGLABS_OWNER_CODE. Il manifest dei moduli non viene restituito agli utenti standard.
- Le operazioni Google Chat e Gmail continuano a richiedere la sessione proprietario già verificata. Il viewer3d.html verifica la sessione prima di mostrare il modello. I relativi endpoint non si basano sul badge dell'interfaccia.
- Nessun nuovo Secret: sono riutilizzati FOGLABS_OWNER_CODE, FOGLABS_SESSION_SECRET, FOGLABS_OWNER_CLAIM_SECRET e i Secret Google Chat/Gmail già configurati.
- La sessione proprietario dura 30 giorni. Se scade o viene rimossa, riaprire PROFILO e ri-verificare Fog user 2024 05 con la chiave privata di attivazione. La chiave non viene salvata dal browser.
- Il pannello PRIME mostra chiaramente gli stati INTEGRATO, BASE/PARZIALE, FONDAMENTA e IN SVILUPPO. FOG VAULT, FOG BACKUP, FOG SIMULATOR e l'orchestrazione multi-agente non vengono presentati come già completati.
- Il catalogo è servito dall'endpoint privato e le schede disponibili aprono gli strumenti già presenti: AI Core, DEV LAB, visualizzatore 3D, Fog Radar, Google Chat, ESP32-S3, videocamera e memoria.
- La cronologia delle aperture del Command Center è locale al browser e non è una memoria cloud condivisa.
- Nota di sicurezza: la protezione reale risiede nelle Pages Functions e nei controlli server-side. Il frontend pubblico non può essere considerato codice segreto; non inserire credenziali o dati proprietari nel markup statico.

DEPLOY 5.18.0
- Sostituire i file del repository con il contenuto dello ZIP mantenendo functions/ nella root e public/ come output directory.
- Build command vuoto; root directory /; branch main; output directory public.
- Non rigenerare i Secrets se sono già presenti. Eseguire npm test, npm run check:js e npm run check:pages prima del push.


GOOGLE CHAT:
Il webhook Google Chat è esclusivamente in uscita: JARVIS può pubblicare messaggi e report su comando esplicito. Non è incluso un bot conversazionale e il sito non legge i messaggi scritti in Google Chat.


Release 5.18.5: mentre JARVIS parla, pronuncia «Jarvis» per interromperlo e inserire subito una nuova richiesta (Chrome/Edge con SpeechRecognition).


Release 5.21.0: 3D Viewer card action, viewer controls, Scan Lab, QR Lab, Image Lab, PDF Lab and Converter. See RELEASE-5.21.0-SCAN-TOOLS-3D-VIEWER.md.
RELEASE 5.21.0 — 3D VIEWER + WORKSHOP TOOLS
- 3D Viewer: apertura manuale dal Command Center tramite ticket proprietario temporaneo; controlli centra, griglia, assi, wireframe, auto-rotazione, info modello, screenshot e schermo intero. Importazione locale di GLB/GLTF, OBJ/MTL, STL, PLY, FBX, DAE e 3DS; per GLTF/OBJ seleziona anche gli asset collegati (BIN, MTL e texture).
- FOG SCAN LAB: acquisizione tramite fotocamera o immagine, ritaglio percentuale, filtri, luminosità/contrasto, OCR italiano (Tesseract.js) ed esportazione PNG/PDF; il testo OCR può essere salvato in Fog Knowledge se D1 è configurato. La correzione prospettica automatica non è inclusa.
- FOG QR LAB: lettura locale QR da fotocamera/immagine; codici a barre tramite BarcodeDetector nei browser che lo supportano. I link non si aprono automaticamente.
- FOG IMAGE LAB: ridimensionamento, rotazione, specchio ed esportazione PNG/JPEG/WebP.
- FOG PDF LAB: unione PDF ed estrazione di pagine nel browser; non modifica PDF protetti da password.
- FOG CONVERTER: conversioni locali per lunghezza, massa, volume, velocità, dati, area, pressione, potenza e temperatura; ora comprende anche comandi vocali per m/s, km/h e unità di area.
- Accesso PRIME e 3D resta riservato al profilo proprietario verificato lato server. Le librerie OCR/QR/PDF e i moduli Three.js vengono caricati da CDN quando servono; il primo uso richiede Internet.
- Nessun cambiamento alle migrazioni D1 o ai Secrets.



RELEASE 5.22.0 — JARVIS PRIME PROFESSIONAL EXPANSION
La sezione PRIME include il catalogo dei moduli, i workspace operativi aggiunti, i comandi vocali e Professional Mode. Consultare README-5.22.0.txt, RELEASE-5.22.0-PRIME-PROFESSIONAL-EXPANSION.md e TEST-REPORT-5.22.0.txt per istruzioni e limiti.

RELEASE 5.22.1 — PROFESSIONAL MODE FIX
Comando vocale diretto, tema steampunk a pagina intera, scanline rossa, player Spotify in dock persistente esterno al modal PRIME e arresto con comando vocale di uscita. Consultare RELEASE-5.22.1-PROFESSIONAL-MODE.md e TEST-REPORT-5.22.1.txt.
