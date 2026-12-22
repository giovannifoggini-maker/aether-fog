# Release 5.27.3 — MorseChat foreground lifecycle + FOG LAB Wiring Map

- Desktop Agent `1.3.0`.
- Apertura MorseChat in finestra app Chrome separata, Edge come fallback.
- Riattivazione della finestra sia all'apertura vocale sia immediatamente prima di ogni invio.
- Attesa minima del caricamento della pagina e verifica della finestra in primo piano.
- Blocco dell'invio se la finestra non è pronta, non è in foreground o è ambigua.
- Voice intents: apri pagina MorseChat; invia testo su MorseChat; invia messaggio già preparato.
- FOG LAB: Wiring Map collegata ai progetti con export CSV.
- Nessuna migrazione D1 o nuovo Secret.
