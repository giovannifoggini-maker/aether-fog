# JARVIS PRIME 5.20.0 — guida rapida

## Aggiornamento Cloudflare
1. Estrai lo ZIP.
2. Sostituisci i file del repository GitHub con il contenuto della cartella principale.
3. Mantieni `functions/` nella root e `public/` come directory statica.
4. Fai commit su `main` e attendi il deployment Pages.
5. Non creare nuovi Secrets. Mantieni i Secrets proprietari, AI Horde e Google Chat già configurati.

## Database
Non ci sono nuove migrazioni per la 5.20.0. Riutilizza D1 `AETHER_DB` e le migrazioni `0001_memory.sql` e `0002_prime_workspace.sql` già richieste dalla 5.19.1. Se non hai ancora creato D1, CAD si può usare localmente ed esportare STL/GLB/JSON, ma non potrà salvare/caricare progetti dal cloud; Data Lab non potrà salvare dataset.

## Comandi vocali CAD
- `Jarvis, apri Fog CAD Lab`
- `Jarvis, crea un cubo` / `aggiungi un cilindro` / `crea una sfera` / `crea un cono` / `crea un toro`
- `Jarvis, duplica il solido`
- `Jarvis, elimina l'ultimo solido`
- `Jarvis, sposta il solido di 10 millimetri a destra`
- `Jarvis, imposta dimensioni del solido a 50 x 30 x 20 mm`
- `Jarvis, cambia materiale in blu`
- `Jarvis, salva progetto CAD`
- `Jarvis, esporta modello STL` / `esporta modello GLB`
- `Jarvis, centra scena CAD`

I comandi operano sul solido selezionato (o sull'ultimo creato). Il caricamento di un CSV o di un file modello dal disco richiede la selezione del file da parte dell'utente per i permessi del browser.

## Data Lab e Circuits Lab
- `Jarvis, apri Fog Data Lab` e seleziona un CSV dal PC.
- `Jarvis, analizza CSV` apre l'importatore.
- `Jarvis, apri Fog Circuits Lab`.
- `Jarvis, calcola partitore con ingresso 5 volt, R1 10000 ohm, R2 10000 ohm`.
- `Jarvis, simula circuito RC con resistenza 10000 ohm, capacità 100 microfarad, tensione 5 volt`.

Circuits Lab è didattico e limitato a esempi a bassa tensione (max 24 V).
