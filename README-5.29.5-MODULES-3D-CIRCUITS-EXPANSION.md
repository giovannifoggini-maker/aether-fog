# JARVIS PRIME 5.29.5 — MODULES 3D & CIRCUITS EXPANSION

Questa release amplia i moduli tecnici già presenti senza cambiare l'autenticazione o i ruoli degli account.

## FOG XRAY — AI Exploded View

- Accetta fino a quattro immagini di riferimento per un'analisi multi-vista; le viste vengono composte localmente in una tavola inviata al modello Vision.
- Usa la larghezza reale come riferimento obbligatorio e altezza/profondità reali come valori facoltativi.
- Rende fino a 18 componenti concettuali con forme box, cylinder, sphere, board, cone e torus.
- Aggiunge selezione da elenco o clic sul componente, evidenziazione, etichette proiettate, wireframe, isolamento e ripristino dell'assieme.
- Aggiunge separazione animata e cursore 0–100%, ricentratura e linee guida tra il punto di origine e i componenti.
- Esporta un modello GLB concettuale, una distinta componenti CSV e il rapporto JSON.
- Se WebGL o il CDN Three.js non sono disponibili, mantiene una vista schematica 2D interattiva di riserva.
- Pulisce observer, listener, animazioni, controlli, geometrie e materiali quando l'analisi viene rigenerata.

**Limiti:** l'IA stima componenti, profondità e rapporti dimensionali a partire dalle immagini. Le misure e la geometria non sono una scansione metrologica né un disegno certificato per produzione. La generazione richiede uno slot AI Horde con modello Vision e credenziali valide.

## FOG CAD LAB — assiemi esplosi

- Aggiunge la vista esplosa per gli assiemi creati con più solidi parametrici.
- Cursore per regolare la separazione e comandi di animazione ESPLODI/RICOMponi.
- Mantiene una trasformazione base indipendente dalla posizione temporanea della vista esplosa.
- Salvataggio progetto ed esportazioni STL/GLB riportano il modello in configurazione assemblata e ripristinano l'anteprima dopo l'operazione.
- I movimenti CAD da mouse, controlli e gesture aggiornano la trasformazione base usata dall'esplosione.

Il CAD resta un modellatore parametrico a solidi primitivi; non introduce in questa release operazioni booleane, vincoli di schizzo o cinematica di assieme.

## FOG 3D VIEWER — esplosione di modelli multi-mesh

- Nuovo pannello VISTA ESPLOSA con cursore, animazione e ricomposizione.
- Riconosce le mesh distinte presenti in modelli GLB/GLTF/OBJ e calcola direzioni di separazione rispetto al centro dell'assieme.
- Comunica chiaramente quando un file contiene una sola mesh: un solido STL monolitico non può essere separato automaticamente in parti che non sono presenti nel file.
- Rispetta il profilo locale di ottimizzazione dispositivo: profilo leggero con antialias disattivato, pixel ratio ridotto e rendering limitato; profilo bilanciato con limite intermedio; profilo completo con qualità maggiore.
- Sospende il ciclo di rendering quando la scheda del browser è nascosta e lo riprende quando torna visibile.
- Mantiene l'accesso riservato al proprietario principale.

## FOG CIRCUITS LAB — calcolatori didattici

- Calcolo di resistenza equivalente, corrente e potenza per due resistenze in serie e in parallelo.
- Calcolatore per resistenza LED con serie E12 e stima di corrente/potenza.
- Limiti input: alimentazione rete resistiva fino a 24 V; calcolatore LED fino a 12 V e 20 mA.

I calcolatori sono didattici e non verificano la sicurezza o la certificazione di un circuito. Verificare sempre datasheet, tolleranze, dissipazione e condizioni effettive prima di realizzare un circuito.

## Compatibilità e account

- Conserva l'identità server-verificata: profilo proprietario = Giovanni, fondatore di FogLabs; semi-proprietario = Greg.
- Non cambia password, Secret Cloudflare, token, ruoli, permessi, dati D1 o accesso alle integrazioni riservate al proprietario.
- Conserva il pulsante OTTIMIZZAZIONE DISPOSITIVO e i profili locali Auto/Risparmio massimo/Completo.
- Le copie statiche in `public/` sono sincronizzate con le sorgenti per Cloudflare Pages.

## Verifiche eseguite

- `npm test`: 426 test Python e 109 test Node superati.
- `npm run check:python`: superato.
- `npm run check:js`: superato, inclusi script inline e modulo 3D.
- `npm run check:pages`: superato, 17 asset sincronizzati.

Non è stato eseguito il deployment su Cloudflare e non sono state eseguite prove fisiche su dispositivi o hardware esterni.
