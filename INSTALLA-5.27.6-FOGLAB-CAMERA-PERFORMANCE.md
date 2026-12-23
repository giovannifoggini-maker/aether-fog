# Installazione JARVIS 5.27.6

1. Estrai lo ZIP completo.
2. Aggiorna il repository GitHub con tutti i file della release.
3. Pubblica il branch collegato a Cloudflare Pages.
4. Ricarica JARVIS con `CTRL+F5`.
5. Sul vecchio telefono ricarica anche la pagina Remote Scanner. Poiché il token della sessione telefonica è temporaneo e resta in memoria della pagina, dopo il refresh genera un nuovo QR/codice da JARVIS e completa nuovamente l’abbinamento.
6. Apri la fotocamera e lascia `AUTO · ADATTIVA`; sui dispositivi meno potenti puoi scegliere `RISPARMIO`.
7. L'analisi oggetti non parte più all'apertura della preview: attiva manualmente `ANALISI OGGETTI DI SFONDO` quando ti serve.

Non sono richieste nuove migrazioni D1 o nuovi Secrets rispetto alla 5.27.5. Il Desktop Agent non cambia.
