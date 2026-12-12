# AETHER / JARVIS PRIME 5.20.1 — Correzione pulsanti Workspace

## Cosa corregge

La versione 5.20.0 aveva nel catalogo server i tre moduli CAD Lab, Data Lab e Circuits Lab, ma i loro identificativi non erano presenti nel registro interno del frontend. Il sistema rifiutava di aprirli prima di costruire l'interfaccia. La 5.20.1 registra correttamente i tre moduli e mostra messaggi chiari in caso di errori.

## Aggiornamento

1. Estrai lo ZIP.
2. Sostituisci i file del repository GitHub con il contenuto della cartella principale.
3. Mantieni `functions/` nella root e `public/` come directory di output Cloudflare Pages.
4. Fai commit su `main` e attendi il deployment.
5. Non modificare i Secrets né il binding D1 già configurati.

## Test dopo la pubblicazione

1. Ricarica il sito con `Ctrl + F5` per assicurarti di caricare il nuovo JavaScript.
2. Apri JARVIS PRIME.
3. Premi `APRI MODULO` su FOG CAD LAB: deve apparire il pannello con la scena 3D e i controlli CAD.
4. Torna al catalogo e prova FOG DATA LAB: deve apparire il selettore CSV.
5. Prova FOG CIRCUITS LAB: devono comparire i calcolatori partitore e RC.
6. In CAD prova `AGGIUNGI SOLIDO`, `DUPLICA`, `ELIMINA`, `CENTRA SCENA` ed esportazione.
7. In Data Lab seleziona un CSV e prova `AGGIORNA ANALISI` ed `ESPORTA CSV`.
8. In Circuits Lab prova `CALCOLA PARTITORE`, `SIMULA CARICA RC` ed `ESPORTA CURVA CSV`.

## Database

Per CAD save/load e `SALVA DATASET SU D1`, il binding `AETHER_DB` e le migrazioni già documentate in 5.19.x restano necessari. CAD può comunque creare solidi ed esportare file localmente senza D1. Data Lab analizza il CSV localmente e può esportarlo senza D1.

## Verifiche

Vedi `TEST-REPORT-5.20.1.txt`. I controlli automatici passano; i test interattivi reali vanno eseguiti sul deployment Cloudflare e nel tuo browser.
