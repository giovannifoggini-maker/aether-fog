JARVIS PRIME 5.24.3 — GOOGLE CHAT CONVERSATION

Aggiornamento dalla 5.24.3 per abilitare la conversazione diretta con il bot Google Chat.

1) Esegui migrations/0004_google_chat_ai_profile.sql nel database D1 aether-prime (binding GOOGLE_DB).
2) Mantieni AETHER_DB -> aether-prime-prod e GOOGLE_DB -> aether-prime.
3) Mantieni tutti i Secrets già configurati; non aggiungere chiavi Groq o AI dedicate.
4) Pubblica il pacchetto completo su GitHub main e attendi il deployment Cloudflare Pages.
5) In AETHER, con il profilo proprietario, apri CONNESSIONE AI e salva lo slot cloud desiderato: la chiave sarà cifrata su GOOGLE_DB per il bot.
6) In Google Chat, installa/apri JARVIS nella conversazione diretta personale e prova a inviargli un messaggio.

I provider locali WebGPU/Ollama non sono utilizzabili da un bot ospitato su Cloudflare.
