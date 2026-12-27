# JARVIS PRIME 5.30.1 — FOG SCHEMATIK C/C++ INTEGRATION

## Cosa aggiunge

FOG LAB include **FOG SCHEMATIK BRIDGE**, un flusso di lavoro per progettare firmware C/C++ con Schematik e continuarlo in FOG MICRO LAB.

1. Apri **FOG LAB → FOG SCHEMATIK BUILDER**.
2. Scegli scheda e framework, descrivi il progetto, i componenti disponibili e i vincoli/pin già verificati.
3. Premi **PREPARA PROMPT TECNICO**, poi **COPIA PROMPT** e **APRI SCHEMATIK**.
4. Incolla la specifica nell'app Schematik e completa la generazione nell'interfaccia ufficiale.
5. Esporta da Schematik i sorgenti come ZIP oppure seleziona i singoli file `.ino`, `.cpp`, `.c`, `.h` e gli altri file di progetto supportati.
6. Torna in JARVIS e usa **IMPORTA IN FOG MICRO LAB**. Il progetto viene salvato nel workspace e puoi modificarlo con lo slot AI configurato, eseguire il pre-check statico ed esportare i sorgenti.

## Limite dell'integrazione

L'interfaccia MCP pubblica di Schematik documentata al momento è in sola lettura (consultazione di componenti, dettagli e guide): non espone un'operazione documentata per creare o generare un progetto. Per questo JARVIS non finge di controllare direttamente la generazione: prepara la specifica, apre Schematik e importa i sorgenti che l'utente esporta.

Schematik può simulare l'esecuzione firmware, ma il suo simulatore non è un simulatore elettrico di tensioni/correnti. Per le misure didattiche DC resta disponibile FOG CIRCUITS LAB.

## Schede

- **LilyGO T-Embed:** profilo custom ESP32-S3, con pinout base documentato nel prompt. Verificare sempre la revisione esatta e i moduli installati; la variante con shield CC1101 può avere il microfono disabilitato. La scheda non viene spacciata per una board Schematik nativa.
- **ESP32-S3 generico, Arduino Uno/Mega, Raspberry Pi Pico, mCore/mBot:** prompt specifici e avvisi sui pinout.
- **Arduino C++** (`setup()`/`loop()`) ed **ESP-IDF C/C++** (`app_main()`) su ESP32-S3.

## Importazione e limiti di sicurezza

L'importatore accetta al massimo 40 file, 120 KB per file e 2 MB complessivi. Blocca percorsi assoluti, path traversal, file nascosti, sorgenti binari e ZIP cifrati; importa solo file testuali con estensioni consentite. L'importazione non esegue script, non compila e non carica firmware.

Il **BUILD PREFLIGHT** è un controllo statico del progetto: non sostituisce Arduino CLI, PlatformIO o ESP-IDF e non certifica che il firmware compili. Prima di collegare hardware, verificare pinout, alimentazione, librerie, limiti elettrici e procedura di test. Non collegare prototipi alla tensione di rete.

## Account e pubblicazione

Giovanni (proprietario) e Greg (semi-proprietario) mantengono ruoli e permessi esistenti. Non sono richiesti nuovi Secret, binding o migrazioni D1 per il bridge. La generazione di una bozza C++ direttamente in FOG MICRO LAB continua a richiedere lo slot AI già configurato.

La build ZIP non pubblica automaticamente il sito su Cloudflare Pages.

## Patch 5.30.1 — comandi vocali

Il filtro degli intenti vocali PRIME riconosce le richieste Schematik prima del dispatcher generale, così non vengono inviate alla chat generica. Sono riconosciute, tra le altre, queste formulazioni:

- «Jarvis, apri Schematik per un controller LED».
- «Jarvis, programma un controller LED tramite Schematik».
- «Jarvis, programma C++ con Schematik per T-Embed».
- «Jarvis, progetta C++ usando Schematik».

Il gestore C++ accetta lo stesso insieme di verbi del classificatore. Nessun permesso, ruolo account, Secret o migrazione database è stato modificato.


## Aggiornamento 5.30.2

La versione 5.30.2 aggiunge un proxy server-side per il catalogo MCP Schematik (search_parts, get_part, search_build_guides, get_build_guide) e un pulsante unico per copiare la specifica e aprire l’app. Il connettore resta read-only: non crea progetti nell’account Schematik. Vedi README-5.30.2-SCHEMATIK-MCP-CONNECTOR.md.
