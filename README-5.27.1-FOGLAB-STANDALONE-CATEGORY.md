# JARVIS + FOG LAB 5.27.1 — categoria autonoma

## Obiettivo

Separare in modo netto il centro operativo del laboratorio dal command center JARVIS PRIME. FOG LAB diventa una categoria di primo livello, visibile accanto a JARVIS PRIME nella barra superiore, con un proprio contenitore e ciclo di apertura/chiusura.

## Modifiche

### FOG LAB fuori da PRIME

- Rimossa la scheda `fog-lab` dal manifest API `/api/owner/manifest` e quindi dal catalogo dei gruppi PRIME.
- Aggiunto il pulsante proprietario **FOG LAB** accanto a **JARVIS PRIME**.
- Aggiunta una finestra autonoma **FOG LAB · LABORATORY OPERATIONS**, con host workspace dedicato, intestazione, chiusura e gestione errori indipendenti.
- Il pannello workspace viene montato nell'host FOG LAB quando si apre il laboratorio e nell'host PRIME quando si apre un modulo dal catalogo PRIME.
- I collegamenti rapidi interni al laboratorio mantengono il contesto FOG LAB; le aperture provenienti dal catalogo PRIME restano nel contesto PRIME.
- Aggiunta apertura vocale: «Jarvis, apri Fog Lab» / «Jarvis, apri Laboratorio FogLabs».
- La categoria usa lo stesso controllo di sessione proprietario; non amplia i permessi agli utenti standard.

### Dati e moduli esistenti

- Progetti, esperimenti, inventario, attrezzature, diagnostica e backup rimangono le stesse funzioni di 5.27.0.
- I record già archiviati non cambiano formato, ID o posizione; non serve migrazione e non si perde il backup precedente.
- MorseChat Bridge e Desktop Agent non sono stati modificati in questa release.
- Le altre schede del catalogo PRIME rimangono in PRIME, non vengono duplicate nella nuova categoria.

## Installazione

1. Estrai lo ZIP.
2. Copia il contenuto nel repository GitHub collegato a Cloudflare Pages.
3. Mantieni i Secrets, i binding e il Desktop Agent 1.1.0 già configurati.
4. Pubblica il branch collegato a Pages.
5. Ricarica JARVIS con `CTRL+F5` o riapri la PWA.
6. Accedi con il profilo proprietario e apri **FOG LAB** dalla barra superiore.

Nessun nuovo Secret o schema D1 è richiesto. Viene mantenuto il workspace D1 esistente; il salvataggio locale continua a essere un fallback non sincronizzato.

## Validazione

I test verificano: assenza di FOG LAB nel manifest PRIME, presenza del pulsante di primo livello, creazione della shell indipendente, instradamento del workspace verso host diversi, routing vocale, mantenimento del record store e sincronizzazione degli asset Pages.

I test automatici non equivalgono a un test nel browser sul deploy effettivo. Dopo la pubblicazione occorre verificare il click sui due pulsanti, il caricamento dei registri e la diagnostica Desktop Agent sul PC reale.
