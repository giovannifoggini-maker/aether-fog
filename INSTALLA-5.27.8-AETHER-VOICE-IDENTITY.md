# Installazione 5.27.8 — Aether Voice Identity

1. Estrai `JARVIS-PRIME-5.27.8-AETHER-VOICE-IDENTITY.zip`.
2. Aggiorna GitHub con l'intero contenuto del pacchetto e pubblica su Cloudflare Pages.
3. Ricarica il sito con `CTRL + F5`. Se usi il server Windows locale, chiudi la vecchia istanza e riavvia `AVVIA-JARVIS.bat` dalla nuova cartella.
4. Premi il comando di benvenuto o chiedi vocalmente «Presentati». La risposta parlata deve identificarsi come Aether.

**Non modificare** la configurazione della parola di attivazione. Non servono nuove variabili Secrets, migrazioni D1 o pairing del Desktop Agent.

La versione 5.27.8 mantiene la denominazione grafica JARVIS PRIME; applica il nome Aether soltanto alla voce dell'assistente. Il testo mandato ai motori vocali sostituisce automaticamente la parola isolata del wake word con «Aether», così anche una risposta AI inattesa non la pronuncia.
