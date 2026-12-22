# Installazione JARVIS 5.27.1 — FOG LAB autonomo

## Pubblicazione web

1. Estrai lo ZIP.
2. Copia il contenuto della cartella `JARVIS-PRIME-5.27.1-FOGLAB-STANDALONE-CATEGORY` nel repository GitHub collegato a Cloudflare Pages.
3. Mantieni i Secrets e i binding Cloudflare esistenti. Non caricare credenziali o `.dev.vars`.
4. Esegui commit e push sul branch di deploy e verifica che Cloudflare Pages completi la pubblicazione.
5. Dopo il deploy, ricarica JARVIS con `CTRL+F5` oppure chiudi e riapri la PWA per aggiornare la cache.

## Nuova navigazione

Dopo l'accesso con il profilo proprietario vedrai due categorie indipendenti nella barra superiore:

- **JARVIS PRIME** — command center e catalogo dei moduli proprietari già esistenti.
- **FOG LAB** — area autonoma del laboratorio, affiancata a JARVIS PRIME e non più elencata nel catalogo PRIME.

Apri **FOG LAB** dalla barra superiore. La finestra ha un proprio contenitore, intestazione e comando **CHIUDI FOG LAB**. Il workspace, i registri, i backup e la diagnostica rimangono nella nuova sezione. I collegamenti rapidi del laboratorio continuano a usare lo stesso contenitore FOG LAB; l'apertura di un modulo dal catalogo PRIME lo mantiene invece in PRIME.

## Dati e servizi

- I record FOG LAB già salvati non vengono spostati né cancellati: mantengono gli stessi ID e lo stesso archivio workspace D1.
- Nessuna migrazione D1 o nuovo Secret Cloudflare è richiesto.
- Se D1 non è disponibile, resta attivo il fallback locale del browser già presente; i record locali non si sincronizzano automaticamente tra dispositivi.
- L'associazione del Desktop Agent usa il token già conservato nel browser: non cancellare i dati del sito.

## Primo test

1. Apri **FOG LAB** dalla barra superiore, accanto a **JARVIS PRIME**.
2. Verifica che il catalogo PRIME non contenga più una scheda FOG LAB.
3. In FOG LAB crea un progetto di prova e apri **ESEGUI DIAGNOSTICA**.
4. Prova **MORSECHAT BRIDGE** dal pannello FOG LAB e conferma manualmente ogni invio. Hardware e finestra Windows reale richiedono comunque una prova sul PC.
