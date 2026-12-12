# AETHER / JARVIS PRIME 5.20.0 — CAD, DATA & CIRCUITS

## Implementato

### FOG CAD LAB
- Editor 3D parametrici browser-based basato su Three.js.
- Solidi: parallelepipedo, cilindro, sfera, cono e toro.
- Dimensioni parametriche in millimetri, posizione XYZ, rotazione XYZ e scala uniforme.
- Selezione, duplicazione, eliminazione, centratura scena e materiali colore.
- Salvataggio/caricamento progetti su Fog Knowledge / Cloudflare D1.
- Esportazione STL binario, GLB binario, JSON progetto e screenshot PNG.
- Comandi vocali per creazione, duplicazione, eliminazione, spostamento, dimensionamento, cambio materiale, salvataggio ed esportazione.

### FOG DATA LAB
- Importazione CSV/TSV locale fino a 5 MB, 10.000 righe e 40 colonne.
- Parser con supporto a delimitatori, virgolette, escape di virgolette, CRLF e newline nei campi quotati.
- Anteprima fino a 25 righe, selezione colonne, grafico fino a 800 punti e statistiche count/min/max/media/mediana.
- Esportazione CSV e salvataggio D1 facoltativo per dataset testuali fino a 95 KB.

### FOG CIRCUITS LAB
- Calcolo del partitore resistivo con tensione di ingresso limitata a 24 V e resistenze tra 1 ohm e 10 megaohm.
- Simulazione transitoria RC di carica, con costante di tempo, grafico e CSV.
- Comandi vocali per dettare i parametri.
- Strumento didattico a bassa tensione; non progettare o testare circuiti collegati alla rete elettrica con questo modulo.

## Integrazione e accesso
- Moduli inclusi nel manifest PRIME server-side.
- Apertura dei moduli e chiamate D1 subordinate alla sessione proprietaria verificata dal server.
- I dati CAD e i dataset salvati sono record `knowledge` nel workspace proprietario e restano scoped all'owner firmato.
- Nuovi moduli aggiunti anche alla gestione delle automazioni allowlisted.
- Import map Three.js inserita prima del caricamento del workspace.

## Requisiti
- Browser moderno con WebGL e supporto JavaScript modules/import maps.
- Connessione Internet per scaricare Three.js e i suoi addon da jsDelivr.
- D1 binding `AETHER_DB` e migrazioni `0001_memory.sql` + `0002_prime_workspace.sql` per salvare e caricare progetti CAD e dataset. Il CAD può essere usato e i modelli esportati anche senza D1; senza D1 la persistenza cloud non funziona.
- Accesso proprietario PRIME valido.

## Limiti dichiarati
- CAD: modella primitive solide e trasformazioni; non include sketch vincolati, feature tree, booleane, loft/sweep, assiemi cinematici, tavole tecniche, CAM, STEP o riparazione mesh. Non è un sostituto di un CAD professionale.
- FOG 3D ENGINE rimane un visualizzatore/importer; la creazione di solidi avviene nel CAD Lab. I modelli importati nel viewer non sono ancora convertibili in feature CAD parametriche.
- Data Lab: analisi locale, non offre al momento query SQL, joins o inferenza statistica avanzata. L'asse X testuale usa l'ordine delle righe; l'asse numerico rispetta la scala numerica.
- Dataset maggiori di 95 KB possono essere analizzati localmente ed esportati, ma non salvati nel workspace D1.
- Circuits: contiene un partitore e un modello RC, non SPICE o analisi di circuiti generali. Non è certificato per la progettazione elettrica.
- Prove reali con WebGL, download di GLB/STL, D1 di produzione, microfono e provider AI devono essere effettuate sul deployment dell'utente.
