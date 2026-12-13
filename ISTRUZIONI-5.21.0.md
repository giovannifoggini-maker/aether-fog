JARVIS PRIME 5.21.0 — INSTALLAZIONE
====================================

1. Estrai l'archivio.
2. Sostituisci i file nel repository GitHub mantenendo `functions/` nella root.
3. In Cloudflare Pages mantieni Framework None, comando build vuoto e output directory `public`.
4. Fai commit su `main` e attendi il deployment.
5. Apri il sito in HTTPS e ricarica con Ctrl+F5.
6. Accedi con il profilo proprietario e apri PRIME → 3D Viewer / Scan Lab / QR Lab / Image Lab / PDF Lab / Converter.

Non sono richiesti nuovi Secrets o migrazioni D1 per questa release. Se vuoi salvare i risultati nel workspace cloud, mantieni configurato il binding D1 `AETHER_DB` e le migrazioni PRIME già applicate.

Per Scanner e QR con fotocamera usa HTTPS e concedi il permesso fotocamera. OCR/PDF/QR possono scaricare librerie da CDN al primo utilizzo.

Comandi vocali di esempio:
- "Jarvis, apri Scan Lab"; "Jarvis, scatta scansione"; "Jarvis, esegui OCR"; "Jarvis, esporta scansione".
- "Jarvis, apri QR Lab"; "Jarvis, avvia lettura QR"; "Jarvis, copia codice".
- "Jarvis, apri Image Lab"; "Jarvis, ruota immagine"; "Jarvis, esporta immagine".
- "Jarvis, apri PDF Lab"; "Jarvis, unisci PDF"; "Jarvis, estrai pagine 2-4".
- "Jarvis, apri Converter"; "Jarvis, converti 5 centimetri in pollici".
- "Jarvis, apri 3D Viewer".

Il rapporto TEST-REPORT-5.21.0.txt elenca controlli automatici e limiti non ancora verificati dal vivo.
