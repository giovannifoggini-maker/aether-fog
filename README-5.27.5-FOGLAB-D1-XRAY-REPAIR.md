# JARVIS PRIME 5.27.5 — FOG LAB D1 + XRAY FIX

## Correzioni principali

- Remote Lab Camera ispeziona `PRAGMA table_info(prime_remote_camera_sessions)` e aggiunge soltanto le colonne opzionali di revisione mancanti. La tabella base richiede sempre `migrations/0006_remote_camera.sql`; la riparazione delle colonne introdotte dalla 0007 è automatica e non richiede query manuali.
- FOG XRAY usa URL CDN Three.js fissati e assoluti, senza dipendere dalla risoluzione di import map per la scena esplosa.
- Se WebGL/CDN non è disponibile, l'analisi non viene persa: appare una vista schematica 2D interattiva e un messaggio esplicito, non una schermata vuota.
- Catalogo Vision include i modelli AI Horde con ingresso immagine anche quando i worker sono momentaneamente a zero: quelli con worker online vengono preferiti, gli altri sono indicati come possibili richieste in coda.
- Le richieste vision usano `response_format: json_object` solo quando il modello dichiara tale supporto; estrazione JSON bilanciata, output più lungo e diagnostica visibile.

## Migrazione D1

Non eseguire di nuovo `0007_remote_video_review.sql`: le colonne opzionali vengono ora verificate e aggiunte dal servizio. `0006_remote_camera.sql` deve già essere presente nel database collegato a `AETHER_DB` (`aether-prime-prod`). Il database Google `GOOGLE_DB` non va modificato.

## Configurazione XRAY

FOG XRAY usa lo slot `AI Horde` salvato in `CONNESSIONE AI` e una chiave valida. Il catalogo è aggiornato dal servizio AI Horde; i modelli compatibili restano selezionabili anche quando non hanno worker attivi, ma la richiesta può rimanere in coda. Se la risposta JSON del modello è incompleta, il modulo effettua un secondo tentativo compatto. Le quote non misurate restano stime, non valori metrologici certificati.

## Verifica

Test statici e automatici inclusi nella release. La prova finale con il D1 dell'account, il browser e i worker AI Horde dell'utente richiede il deploy sul suo ambiente.
