JARVIS PRIME 5.24.2

Correzione del controllo same-origin Gmail: le richieste GET browser senza Origin vengono verificate tramite Fetch Metadata o Referer same-origin, mantenendo il rifiuto delle richieste cross-origin.
Chiarito anche il messaggio del vecchio webhook Gmail, che è opzionale e distinto da Gmail API OAuth.

Nessuna nuova variabile Cloudflare, database o migrazione richiesta. Mantenere i binding AETHER_DB e GOOGLE_DB già configurati.
