JARVIS PRIME 5.24.1

Correzione D1 per installazioni con due database:
- AETHER_DB = aether-prime-prod (database principale, invariato)
- GOOGLE_DB = aether-prime (database integrazioni Google)

Applicare migrations/0003_google_integrations.sql al database aether-prime.
Aggiungere il binding D1 GOOGLE_DB in Cloudflare Pages e poi eseguire un nuovo deployment.
Non spostare AETHER_DB e non cancellare alcun database.
