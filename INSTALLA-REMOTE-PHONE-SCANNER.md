# Attivare il Remote Phone Scanner

1. In Cloudflare Pages verifica che il progetto usi `functions/` dalla root e `public/` come directory pubblicata.
2. In Workers & Pages → Settings → Bindings controlla che il database D1 della memoria PRIME sia collegato con nome binding `AETHER_DB`. Non usare `GOOGLE_DB`.
3. Apri **D1 → il database collegato a `AETHER_DB` → Console**, incolla tutto il contenuto di `migrations/0006_remote_camera.sql` ed eseguilo una sola volta. La migrazione crea la tabella di sessione temporanea; non cancella le altre tabelle.
4. Pubblica i file aggiornati su GitHub/Cloudflare Pages.
5. Sul computer: entra come profilo proprietario, apri PRIME → Visione locale → genera il QR del Remote Scanner.
6. Sul vecchio telefono apri il QR. La pagina `/phone-camera.html` richiede il permesso fotocamera e abbina il dispositivo con un codice monouso.
7. Premi **SCATTA E INVIA**. Per invii ripetuti abilita **SCANSIONE AUTOMATICA** sul telefono. Per descrizioni più ampie premi sul computer **ANALIZZA ULTIMO SCATTO CON IA**.

**Importante:** il telefono invia fotografie compresse, non un flusso video continuo. Il trasferimento usa la sessione temporanea in D1; la foto viene letta dal computer e rimossa dalla casella D1. Le sessioni scadono dopo quattro ore. Il telefono deve aprire il link HTTPS del tuo sito pubblicato: `localhost` del PC non è raggiungibile come host del telefono.

## Analisi registrazione
Nel pannello Visione locale seleziona un file video, quindi premi **AVVIA ANALISI REGISTRAZIONE** oppure usa il comando vocale «Jarvis, avvia analisi della registrazione». L'analisi campiona fotogrammi a intervalli di circa 1,5 secondi, fino a 120 fotogrammi. Il video resta nel browser e non viene caricato automaticamente.
