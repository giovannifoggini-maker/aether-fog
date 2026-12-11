# AETHER / JARVIS 5.17.1 — Ripristino controlli manuali e agente AI Windows

## Correzioni principali
- Comandi manuali di modulo nuovamente sempre visibili sotto la barra superiore; i relativi listener esistenti sono mantenuti. I comandi vocali di apertura scorrono fino alla barra, invece di usare l’API `open` di un elemento non-collassabile.
- Pulsanti Cambia voce e Premi e parla nuovamente visibili.
- Aggiunta installazione locale Windows Ollama e caricamento di Qwen 3 4B o Qwen 3 1,7B senza API key.
- Server locale: stato Ollama, download modello in background, selezione motore e chat locale tramite API loopback 127.0.0.1:11434.
- Conservato WebLLM/WebGPU come alternativa. Il caricamento WebGPU resta limitato a browser desktop compatibili.
- Gemini rimosso dalla selezione API per questa build; nessun tentativo di aggirare requisiti di età o accesso. Il percorso predefinito senza chiavi è il modello Qwen 3 locale.

## Installazione agente AI
1. Su Windows eseguire `INSTALLA-AGENTE-IA.bat`. Lo script usa il canale d'installazione ufficiale Ollama.
2. Avviare AETHER da `AVVIA-JARVIS.bat`.
3. Aprire `CONNESSIONE AI`, verificare l'agente, selezionare Qwen 3 4B o 1,7B e premere `SCARICA MODELLO`.
4. Quando il download è completato, premere `USA COME MOTORE JARVIS`.
5. Il modello gira sul PC in locale. Non richiede chiavi API o un account Google.

## Limiti
- Il primo download richiede Internet e spazio su disco (Qwen 3 4B circa 2,5 GB; Qwen 3 1,7B circa 1,4 GB secondo il catalogo Ollama).
- Velocità e qualità dipendono da RAM, CPU e GPU disponibili.
- Ollama locale è disponibile nella versione Windows avviata tramite il launcher locale; una pagina Cloudflare statica non può accedere direttamente al servizio loopback del PC.
- Il modello Qwen3 è pubblicato nel catalogo Ollama con licenza Apache 2.0.

## Verifiche

Consultare `TEST-REPORT-5.17.1.txt`: include 151 test automatici, controlli sintassi Python/JavaScript e controllo struttura Cloudflare Pages. L’installazione Ollama e l’inferenza reale vanno completate sul PC Windows dell’utente.
