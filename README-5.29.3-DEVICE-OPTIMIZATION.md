# JARVIS PRIME 5.29.3 — Device Adaptive Performance

## Nuova funzione
- Aggiunto il pulsante **OTTIMIZZA DISPOSITIVO** nella barra superiore.
- Rilevamento locale delle risorse dichiarate dal browser: memoria indicativa, thread CPU, display touch/compatto e stato/rete con risparmio dati.
- Profili: AUTOMATICO (leggero per hardware limitato, bilanciato per dispositivi più recenti), RISPARMIO MASSIMO e COMPLETO.
- Il profilo viene salvato solo nel browser/dispositivo e si applica anche alle pagine separate 3D Viewer sullo stesso dominio.
- Modalità leggera: riduce pixel ratio, densità particelle, filamenti, frequenza di rendering, ombre/filtri/blur e frequenza degli aggiornamenti non essenziali.
- La telecamera usa temporaneamente il profilo ECO quando è attiva l'ottimizzazione leggera; la selezione camera manuale originale resta salvata e viene ripristinata quando si torna al profilo completo.
- Il Viewer 3D usa pixel ratio e frequenza di rendering ridotti con profilo leggero/bilanciato.

## Funzioni e account preservati
- Nessun reparto, pulsante funzionale, modulo, progetto o strumento viene nascosto o rimosso.
- Nessuna modifica all'autenticazione, ai token, ai ruoli server-side o ai permessi.
- Gli account proprietario e `greg` mantengono le autorizzazioni già configurate. La preferenza prestazioni è locale al dispositivo, non collegata all'identità.
- Voce, microfono, AI, ricerca, fotocamera, Workspace, FOG LAB, Mission Control e funzioni protette continuano a seguire le proprie regole e i propri requisiti hardware/servizi.

## Utilizzo
1. Aprire JARVIS sul dispositivo da ottimizzare.
2. Premere **OTTIMIZZA DISPOSITIVO**.
3. Selezionare **APPLICA PROFILO CONSIGLIATO**. Per dispositivi molto vecchi scegliere **RISPARMIO MASSIMO**.
4. Per ripristinare tutta la grafica scegliere **RIPRISTINA COMPLETO**.

Il rilevamento è limitato alle informazioni che il browser espone; non vengono installati componenti né scaricati modelli. Nessun dato hardware viene inviato al server. Per vedere l'effetto sul carico grafico potrebbe essere necessario ricaricare un Viewer 3D già aperto.

## Verifiche
- Sintassi del nuovo script locale e controllo Pages.
- Suite di regressione account proprietario/semi-proprietario.
- Test automatici per il rilevamento, i profili, il rendering adattivo, l'integrazione camera/3D e l'assenza di modifiche ai permessi.
