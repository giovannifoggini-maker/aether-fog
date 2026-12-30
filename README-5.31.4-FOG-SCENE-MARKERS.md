# JARVIS PRIME 5.31.4 — FOG SCENE MARKERS

## Novità

- Estende FOG GAME OBJECTIVE TRACKER con **FOG SCENE MARKERS**.
- Il modello vision può segnalare fino a 8 oggetti ambientali non viventi legati alla missione: oggetti quest, collezionabili, risorse, porte, uscite, interruttori, terminali, landmark e oggetti interattivi.
- Ogni scheda mostra nome, tipo, zona approssimativa dello schermo, confidenza stimata dal modello ed evidenza visiva. Le zone sono descrittive e non sono coordinate di puntamento.
- I risultati vengono filtrati nel client tramite una whitelist di categorie e regioni; elementi con tipi non consentiti vengono scartati.
- La modalità resta in sola osservazione: nessun input mouse/tastiera, movimento del puntatore o controllo del gioco.

## Limiti intenzionali

- Non identifica, marca o segue mostri, creature, NPC, avatar, player, avversari o partecipanti PvP.
- Non fornisce coordinate di mira, target-lock, aggancio del mirino, auto-aim o attacchi automatici.
- Il risultato dipende dalla leggibilità dello screenshot e dal modello vision selezionato. Le etichette e la confidenza sono stime del modello, non una garanzia.
- La modalità Minecraft single-player Autopilot resta separata e non riceve nuove capacità di puntamento o combattimento.

## Installazione

1. Sostituisci i file del progetto con questo pacchetto completo.
2. Pubblica la cartella `public` su Cloudflare Pages come nella configurazione già esistente.
3. Il companion Windows 1.5.1 non richiede aggiornamento per questa funzione, perché i marker vengono elaborati e visualizzati dal frontend.
4. Apri FOG LAB → FOG COMPUTER PILOT → FOG GAME OBJECTIVE TRACKER, seleziona un modello vision e autorizza gli snapshot per la missione.

## Verifica

I test automatici del progetto verificano il parsing dei marker, la whitelist e l'esclusione delle entità viventi. Non equivalgono a una prova su ogni gioco o a un test su un PC Windows fisico.
