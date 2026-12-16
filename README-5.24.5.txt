JARVIS PRIME 5.24.5 - GOOGLE CHAT ASYNC AI HORDE

Leggi ATTIVA-GOOGLE-CHAT-QUEUE-5.24.5.md.

Questa release aggiunge una Queue Cloudflare e un Worker consumer separato per consentire ad AI Horde di terminare la risposta anche quando supera il limite sincrono di Google Chat. Il consumer controlla lo stato una volta per invocazione e riprova tramite Queue ogni 30 secondi, evitando attese lunghe e troppe subrequest in una singola invocazione.

Non cambiare i database esistenti:
- AETHER_DB -> aether-prime-prod
- GOOGLE_DB -> aether-prime

Esegui solo migrations/0005_google_chat_jobs.sql su aether-prime.

Nuove risorse:
- Cloudflare Queue: jarvis-google-chat-jobs
- Pages producer binding: GOOGLE_CHAT_QUEUE
- Consumer Worker: jarvis-google-chat-consumer
- Worker D1 binding: GOOGLE_DB -> aether-prime

Nuovi Secrets nel Worker consumer:
- GOOGLE_TOKEN_ENCRYPTION_KEY (stesso identico valore già presente su Pages)
- GOOGLE_CHAT_SENDER_SERVICE_ACCOUNT_JSON (JSON di un service account creato nel progetto Google Cloud della Chat app)

Non serve una nuova API AI/Groq: il consumer legge il profilo AI cifrato sincronizzato da AETHER.
