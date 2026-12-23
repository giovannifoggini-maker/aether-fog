# JARVIS / FOG LAB 5.27.4 — FOG XRAY + Remote Video Review

## Novità principali

### FOG XRAY · AI Exploded View
- Nuovo modulo accessibile dalla categoria autonoma **FOG LAB**.
- Caricamento da 1 a 4 immagini di riferimento.
- Selezione di un modello Vision AI Horde.
- Inserimento della larghezza reale e, facoltativamente, altezza e profondità note in millimetri.
- Analisi AI di funzione dell'oggetto, componenti visibili/inferiti e rapporti dimensionali.
- Ricostruzione 3D schematica Three.js con vista esplosa regolabile, controlli di rotazione e quote stimate.
- Salvataggio dell'analisi nel workspace FOG LAB (D1 quando disponibile, altrimenti storage locale).

**Limite metrologico:** una o più immagini ordinarie non forniscono da sole geometria e dimensioni fisiche certe. Le quote delle parti sono stime generate dai rapporti visivi del modello, ancorate alle dimensioni di riferimento inserite dall'utente. Componenti nascosti e profondità non osservabili sono ipotesi. Il risultato non è un CAD certificato né un modello pronto per produzione o lavorazioni: misurare fisicamente e verificare in CAD prima di usare quote reali.

### Remote Lab Camera · Video segmentato dal telefono
- La pagina `phone-camera.html` ora include davvero tutti i controlli LIVE BUFFER / REC / contatore coda / clip conservati.
- Registrazione video esplicitamente attivata dall'utente sul telefono; indicatore REC visibile durante la registrazione.
- `getUserMedia` richiede `audio:false`: il microfono non viene acquisito.
- Segmenti video di circa 4 secondi, registrati localmente e inviati in sequenza alla mailbox temporanea di JARVIS.
- JARVIS estrae fotogrammi rappresentativi dal clip e, con AI Horde Vision configurato, assegna uno dei tre esiti: `important`, `discard`, `uncertain`.
- `discard` viene applicato soltanto a un esito AI esplicito; in caso di errore, risposta non valida o analisi ambigua il segmento è `uncertain` e viene conservato.
- `important` salva il riepilogo dell'evento in FOG LAB e conserva il clip sul telefono come link temporaneo scaricabile.
- La coda locale è limitata a 8 segmenti. Quando è piena, la registrazione entra in pausa e riprende dopo che JARVIS libera spazio.
- I clip importanti/incerti restano disponibili nella pagina telefono corrente (massimo 5 collegamenti temporanei). Scaricarli prima di disconnettere o ricaricare la pagina.
- Un segmento oltre il limite di invio viene conservato come incerto sul telefono, non classificato come inutile.
- Wake Lock schermo richiesto se il browser lo supporta; altrimenti mantenere pagina e schermo attivi.

**Limite di conservazione:** il video originale non viene archiviato in D1. Viene analizzato tramite una scheda di tre fotogrammi campionati; il riepilogo degli eventi importanti viene salvato in FOG LAB, mentre il file video importante resta temporaneamente sul telefono finché non viene scaricato. Il buffer è in memoria del browser: ricaricare/chiudere la pagina elimina i link temporanei non scaricati.

## Requisiti
- Deploy HTTPS su Cloudflare Pages.
- Binding `AETHER_DB` verso il database D1 generale `aether-prime-prod`.
- Slot AI Horde configurato nel pannello Connessione AI con API key e modello Vision disponibile per l'analisi automatica e FOG XRAY.
- Browser del telefono con `getUserMedia` e `MediaRecorder` WebM/MP4. In caso di browser vecchio non compatibile, rimane disponibile lo scatto JPEG manuale; il video segmentato non può essere usato.
- Per continuare a registrare, tenere aperta la pagina del telefono. Risparmio energetico, blocco schermo o sospensione del browser possono interrompere la registrazione, anche quando il browser dichiara il supporto Wake Lock.

## Database
La release usa la migrazione `migrations/0007_remote_video_review.sql`. Applicarla **una sola volta** al database D1 generale `aether-prime-prod`, quello collegato al binding `AETHER_DB`. Non applicarla al database Google `aether-prime` / `GOOGLE_DB`.

Se le colonne della migrazione sono già presenti, non eseguire nuovamente gli `ALTER TABLE`.

## Installazione
Vedere `INSTALLA-5.27.4-FOGLAB-XRAY-REMOTE-VIDEO.md`.

## Test
- 374 test Python.
- 63 test JavaScript.
- Verifica sintassi inline pagina telefono.
- Verifica sintassi delle Pages Functions e dei moduli JS.
- Verifica sincronizzazione degli asset `public/`.
- Integrità ZIP.

I test automatici non sostituiscono il collaudo su telefono fisico, browser specifico, account AI Horde e database Cloudflare reale.


## Riferimento video esterno

Il link YouTube Shorts indicato nella richiesta non è risultato accessibile al sistema di verifica; il design FOG XRAY adotta quindi l'estetica oscilloscopio e la vista esplosa descritte dall'utente, senza dichiarare una replica fedele del filmato.
