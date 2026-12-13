# JARVIS PRIME 5.23.0 — ULTIMATE PROFESSIONAL SUITE

## Obiettivo

Espandere l'unica sezione JARVIS PRIME con l'intero catalogo professionale FogLabs, mantenendo la modalità Standard per gli altri utenti e la verifica proprietaria lato server per ogni apertura PRIME e per le relative API.

## Catalogo

- 139 moduli unici.
- 19 categorie.
- 139 moduli hanno una frase di comando vocale.
- Tutti i moduli ricevono un percorso di apertura manuale: workspace specifico, azione registrata oppure pannello trasparente dei prerequisiti.
- I comandi vocali sono ricavati anche dal campo `voice` restituito dal manifest proprietario, oltre agli alias storici.

### Stato dichiarato nel manifest

| Stato | Numero | Significato |
|---|---:|---|
| `ready` | 29 | Strumento collegato disponibile con le funzioni indicate nella descrizione. |
| `limited` | 98 | Strumento reale ma con limiti dichiarati, dipendenze o copertura parziale. |
| `foundation` | 3 | Fondamenta già presenti, ma non ancora un agente autonomo completo. |
| `planned` | 9 | Richiede un motore nativo/esterno o un'integrazione non configurata; la scheda mostra prerequisiti, non simula l'esecuzione. |

## Workbench e strumenti browser-locali

La toolbench PRIME comprende, fra gli altri:

- Analisi CSV/TSV, pulizia righe, statistiche descrittive, trend e grafici.
- Confronto di revisioni testuali e test locali basati su asserzioni.
- Diagnostica D1 del workspace, macro vocali consentite e ricerca trasversale negli archivi.
- Analisi STL, rimozione di facce duplicate/degeneri, bounding box e statistiche mesh.
- Importazione di nuvole di punti XYZ/CSV/PLY ASCII con proiezione XY.
- Editor PCB concettuale 2D con pad/piste e output SVG/JSON (non è un EDA professionale e non genera Gerber/DRC).
- Test HTTP dal browser, soggetto a CORS e ai permessi dell'endpoint.
- Audit statico dei file e manifest forniti; non è una certificazione e non interroga automaticamente CVE live.
- Diagrammi architetturali Mermaid, Dockerfile/compose di partenza e manifest plugin descrittivi.
- OCR/scansione già presente, analisi locale immagini, hash SHA-256 e differenza pixel.
- Estrazione di fotogrammi da video locale; non effettua analisi semantica continua.
- Planimetria 2D da misure inserite, non scansione LiDAR/fotogrammetria.
- Creazione eventi ICS, verbali da trascrizioni fornite, documenti HTML/PDF e presentazioni HTML.
- Analisi waveform, peak/RMS e normalizzazione WAV.
- Catalogo asset con hash, profilo Digital Twin manuale, statistiche e utility di esportazione.

## Requisiti ancora non soddisfatti

I moduli seguenti restano `planned` perché richiedono un motore o una connessione ulteriore:

- FOG 3D Scanner Pro: motore di fotogrammetria multi-foto per ricostruire mesh.
- FOG Desktop Pilot e FOG Remote Desktop: agente desktop nativo autenticato, installato dall'utente.
- FOG Deploy Control e FOG Deploy Pipeline: collegamento GitHub/Cloudflare con scope minimi e autorizzazioni esplicite.
- FOG Assembly Studio: kernel CAD/assembly per vincoli, giunti e cinematica.
- FOG Call Assistant: app nativa e integrazione telefonica consentita dal sistema operativo.
- FOG Render Farm: worker di rendering remoti collegati e autorizzati.

Altri moduli `limited` rimangono limitati alle capacità effettivamente indicate nel manifest (ad esempio ricerca testuale, export manuale, tool locale, assenza di sincronizzazione o analisi professionale).

## Voice-first e controlli manuali

Ogni modulo espone una frase vocale nel manifest e un ingresso manuale nel Command Center. La navigazione vocale usa la frase dichiarata dal modulo, così il pulsante e il comando aprono lo stesso workspace. Le azioni pericolose, esterne, di pubblicazione o cancellazione restano soggette a conferma/permesso.

## Sicurezza e dati

- Il manifest PRIME è fornito solo dopo `verifyOwnerSession` sul server.
- Le aperture workspace richiedono sessione proprietaria e chiamata autenticata a `/api/owner/status`.
- Le API del workspace restano protette dal controllo owner e dal binding D1.
- Non vengono aggiunte nuove credenziali o segreti per questa release.
- La persistenza cloud richiede il binding D1 `AETHER_DB` e le migrazioni già previste `0001_memory.sql` e `0002_prime_workspace.sql`.
- Non viene implementato un bot conversazionale Google Chat: resta il webhook in uscita per inviare report/messaggi su richiesta.

## Professional Mode

La modalità professionista globale preesistente è mantenuta. L'eventuale riproduzione musicale usa il player/piattaforma ufficiale configurata: autoplay e continuità possono dipendere dal browser e dalle autorizzazioni utente. Nessun file audio commerciale è incluso nel pacchetto.

## Pubblicazione

1. Estrarre lo ZIP.
2. Sostituire il contenuto del repository con i file del progetto.
3. Mantenere `functions/` nella root e `public/` come directory di output.
4. Commit su `main` e attendere il deployment Cloudflare Pages.
5. Aggiornare il sito con `Ctrl+F5`.

Non sono richieste nuove migrazioni o nuovi Secrets rispetto alla configurazione PRIME esistente.
