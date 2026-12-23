# RELEASE 5.27.7 – AI HORDE LATENCY OPTIMIZATION

La versione 5.27.7 riduce l'overhead della chat Cloudflare con AI Horde: catalogo e prompt precaricati in background, memoria con attesa limitata, pool fino a cinque modelli della stessa famiglia, streaming SSE, output token cap più prudenti e misurazione di TTFT/tempo totale.

Aggiunta una preferenza opzionale `PRIORITÀ RAPIDITÀ` basata su `availability_mode: fail_fast`. Se attivata, AI Horde può rifiutare subito una richiesta non servibile entro il budget invece di lasciarla in coda. È disattivata di default perché privilegia il tempo di risposta rispetto alla probabilità che la richiesta venga servita.

Nessuna migrazione D1 o nuova API key. La latenza dei worker pubblici rimane esterna al controllo di JARVIS.
