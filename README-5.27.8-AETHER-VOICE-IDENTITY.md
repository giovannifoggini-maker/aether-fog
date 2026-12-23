# JARVIS PRIME 5.27.8 — AETHER VOICE IDENTITY

## Obiettivo

La presentazione vocale dell'assistente usa il nome **Aether** e non pronuncia il nome di attivazione. Il nome e la grafica del progetto JARVIS PRIME restano invariati nell'interfaccia.

## Modifiche

- Il saluto di avvio pronunciato è ora: «Aether online. Sistemi attivi. Pronto per i comandi vocali.»
- Il prompt AI Cloud e quello del server locale indicano che, quando gli viene chiesto di presentarsi, l'assistente deve dire «Sono Aether, l'assistente AI di FogLabs».
- La normalizzazione dell'audio sostituisce ogni occorrenza della parola isolata `Jarvis` con `Aether` prima di inviare testo ai motori vocali browser, Windows, ElevenLabs o Gemini. Il testo visualizzato nella chat e la denominazione grafica del progetto non vengono rinominati.
- Le istruzioni vocali integrate per conferme, avvio camera e ricerca non leggono più ad alta voce la parola di attivazione.
- Il companion Google Chat usa la stessa identità «Aether».
- Cache prompt, service worker, manifest, launcher e identificativi build sono aggiornati a 5.27.8.

## Installazione

1. Estrai lo ZIP completo.
2. Aggiorna il repository GitHub con tutti i file e pubblica su Cloudflare Pages.
3. Se usi la versione locale Windows, chiudi il server precedente e avvia `AVVIA-JARVIS.bat` dalla nuova cartella.
4. Ricarica la pagina con `CTRL + F5`.
5. Prova il saluto e chiedi: «Presentati». La voce deve pronunciare Aether, mai il nome di attivazione.

Non servono nuove migrazioni D1, Secrets, chiavi AI o pairing del Desktop Agent. La parola di attivazione resta configurata come prima: è soltanto l'uscita vocale a non pronunciarla.

## Verifiche

- 408 test Python superati.
- 67 test JavaScript superati.
- Compilazione Python, sintassi JavaScript e verifica degli asset Cloudflare Pages superate.
- Non è stato eseguito un test acustico sul PC dell'utente; la prova della voce finale va confermata sul dispositivo dopo il deploy.
