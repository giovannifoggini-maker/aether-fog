# JARVIS PRIME 5.29.7 — FOG CIRCUIT BUILDER / AMBER FOG LAB

## Cosa cambia

Questa release completa il banco circuitale virtuale e uniforma la presentazione della sezione FOG LAB alla HUD principale di JARVIS: nero profondo, pannelli squadrati, bordi e indicatori color ambra. Sono stati convertiti anche gli stili legacy di XRAY, CAD e dei pannelli secondari che contenevano ancora vecchie tinte verdi.

Il modulo **FOG CIRCUITS LAB** è instradato sempre nella sezione FOG LAB, anche quando viene aperto tramite comando vocale o da un collegamento secondario.

## Simulatore circuitale

Aprire **FOG LAB → FOG CIRCUITS LAB → CIRCUIT BUILDER DC**.

Nel banco virtuale puoi:

- aggiungere una sorgente DC virtuale, resistori, LED e interruttori;
- spostare i componenti sul banco con mouse o touch;
- creare e rimuovere collegamenti selezionando i terminali A/B;
- modificare tensione sorgente, valore del resistore e modello del LED;
- aprire/chiudere l'interruttore virtuale;
- avviare la simulazione e leggere tensioni, correnti, potenze e stato per componente;
- visualizzare corrente totale, potenza erogata/dissipata, LED accesi e bilancio energetico;
- ricevere avvisi su circuito aperto, cortocircuito, componenti non collegati, corrente LED elevata e dissipazione resistiva elevata;
- caricare l'esempio LED, esportare/importare un progetto JSON e archiviarlo in Fog Knowledge/D1;
- conservare una bozza locale separata per account/dispositivo.

La routine di importazione valida formato, identificativi, componenti, valori elettrici, numero dei componenti e collegamenti prima di renderli. Anche i circuiti ripristinati dalla memoria locale o da Fog Knowledge passano dalla stessa validazione.

### Limiti del motore

- Una sola sorgente DC virtuale per circuito.
- Sorgente: 0,1–12 V.
- Resistori: 1 Ω–1 MΩ.
- LED: caduta diretta modellata tra 1 e 3,6 V.
- Banco: massimo 12 componenti e 64 collegamenti.
- Rete DC resistiva con modello LED lineare semplificato: non è SPICE e non sostituisce un simulatore professionale completo.
- Il calcolatore RC separato fornisce la curva didattica di carica; il solver principale non è un simulatore generale di transitori o AC.

L'interfaccia del laboratorio è ambra/nera. La scelta di colori LED (rosso, ambra, verde, blu, bianco) descrive il componente virtuale e non cambia la palette dell'interfaccia.

## Altri calcolatori mantenuti

Partitore resistivo, rete serie/parallelo, calcolatore LED e modello RC didattico restano disponibili nel modulo FOG CIRCUITS LAB.

## Account e permessi

La logica server-side dei ruoli non è stata modificata:

- Giovanni — proprietario principale e fondatore di FogLabs.
- Greg — semi-proprietario.

Le sessioni, i permessi, gli endpoint riservati al proprietario e l'ottimizzazione dispositivo restano invariati. Nessun nuovo Secret o migrazione D1 è richiesto da questa release.

## Hardware e sicurezza

Questo banco è esclusivamente una **simulazione software** a bassissima tensione virtuale (massimo 12 V). Non misura circuiti fisici, non pilota alimentatori o componenti reali, non comanda hardware e non certifica un progetto. Non è destinato a circuiti collegati alla rete elettrica. Le soglie mostrate sono riferimenti didattici del modello, non certificazioni di sicurezza per componenti reali.

## File per Cloudflare Pages

La copia `public/` è stata sincronizzata con le risorse sorgenti richieste dalla build Pages, incluso `fog-circuit-solver.js`. La build è stata controllata localmente; il deployment sul progetto Cloudflare dell'utente non è stato eseguito.

Per pubblicare, caricare il contenuto dello ZIP nel repository di progetto e lasciare eseguire il normale deployment Pages, oppure usare il metodo di pubblicazione già adottato per JARVIS. Non occorre modificare Secret o fare migrazioni D1 per il solo banco circuitale.
