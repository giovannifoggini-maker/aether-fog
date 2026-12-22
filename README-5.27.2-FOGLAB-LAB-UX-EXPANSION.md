# JARVIS PRIME 5.27.2 — FOG LAB LABORATORY WORKSPACE

Questa release migliora l'interfaccia FOG LAB e aggiunge strumenti di gestione del lavoro di laboratorio.

## Nuova grafica
- Palette verde tecnica distinta dal tema ambra di JARVIS PRIME.
- Dashboard con statistiche compatte e stato dell'archivio.
- Pulsanti rapidi in griglia responsive.
- Schede e campi uniformi, senza overflow orizzontale.
- Griglie a due colonne su desktop, una colonna su schermi stretti.
- Fix del registro recenti: il ridisegno non rimuove più il titolo della sezione.

## Nuove funzioni
- Workshop Board: attività divise in Da fare / In corso / Completato, con priorità, scadenze e progetto associato.
- Bench Log: misurazioni numeriche con unità, strumento, progetto, data e note.
- Promemoria di manutenzione e calibrazione per le attrezzature.
- Ricerca libera e filtro per tipologia nel registro.
- Export CSV per attività e misurazioni, oltre a inventario CSV e backup JSON.

## Compatibilità dati
I dati continuano a usare la tabella e il binding PRIME D1 esistenti (`AETHER_DB`) come record `knowledge` con metadati `meta.labType`. Non occorre creare database o applicare migrazioni. I record locali precedenti restano leggibili. In assenza di D1 si applica il fallback browser già esistente.

## Installazione
1. Estrai lo ZIP.
2. Aggiorna il repository GitHub con tutti i contenuti mantenendo le cartelle.
3. Pubblica il branch collegato a Cloudflare Pages.
4. Ricarica JARVIS con `CTRL + F5`.
5. Apri **FOG LAB** accanto a **JARVIS PRIME**.
6. Prova a creare un task, cambiarne stato, aggiungere una misura e cercarla nel registro.

Non cambiare Secrets, database, migrazioni o Desktop Agent.

## Stato delle verifiche
362 test Python e 61 test Node superati; controlli JS/Python e sincronizzazione Pages superati. Non sono stati simulati dispositivi fisici o strumenti di misura.
