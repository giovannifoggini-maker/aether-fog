# Pubblicazione AETHER 5.10.2 su GitHub e Cloudflare Pages

## 1. GitHub

1. Crea o apri il repository del progetto.
2. Carica tutti i file e le cartelle della ZIP mantenendo la struttura.
3. Verifica che `index.html`, `_headers`, `functions/` e `manifest.webmanifest` siano nella root.

## 2. Cloudflare Pages

1. Crea un progetto Pages collegato al repository.
2. Framework preset: **None**.
3. Build command: lascia vuoto.
4. Build output directory: `/` (root del progetto).
5. Pubblica e attendi il deploy in HTTPS.

## 3. Motore IA

Non servono chiavi API, account AI, binding di inferenza o Secret AI. Llama 3.2 viene caricato nel browser con WebLLM 0.2.86 e usa WebGPU sul dispositivo che apre il sito. Il primo caricamento richiede Internet per scaricare libreria e pesi del modello. Il browser e la GPU devono supportare WebGPU.

## 4. Memoria persistente (facoltativa)

Il sito e l’inferenza locale funzionano anche senza Cloudflare Access e D1: in questo caso la memoria viene conservata nel browser del dispositivo. Per proteggere il sito e conservare la memoria tra sessioni e dispositivi puoi configurare Cloudflare Access e D1:

1. Crea un database D1 chiamato `AETHER_DB`.
2. Associa il binding `AETHER_DB` al progetto Pages.
3. Esegui `migrations/0001_memory.sql`.
4. Configura Cloudflare Access e verifica che il middleware possa ottenere l'identità autenticata.

Senza D1, il motore locale continua a funzionare; viene persa soltanto la memoria persistente server-side.

## 5. Verifica finale

- Apri il sito da Chrome o Edge aggiornato.
- Vai in **CONNESSIONE AI** e premi **SCARICA / CARICA IA LOCALE**.
- Attendi che la barra arrivi al 100%, quindi esegui **TEST RISPOSTA IA**.
- Prova chat, traduzione, fotocamera e comandi vocali.
- Se WebGPU non è disponibile, prova Edge o Chrome aggiornati e verifica la compatibilità della GPU e dei driver; il motore locale WebGPU non può partire su un dispositivo privo di WebGPU. In alternativa è possibile selezionare un provider API configurato.
