# JARVIS PRIME 5.24.5 — Google Chat Async AI Horde

Google Chat now acknowledges incoming messages immediately and hands the work to a Cloudflare Queue. A separate Cloudflare Worker consumer checks the native AI Horde asynchronous chat API once per Queue delivery, schedules a delayed retry while it is still pending, and posts the final reply with the Google Chat API.

- Avoids the synchronous 30-second Chat interaction deadline.
- Persists job IDs and AI Horde request IDs in the `GOOGLE_DB` D1 database.
- Reuses the encrypted AETHER AI provider profile; no separate Groq or AI API Secret.
- Uses `horde.operation_key` and Google Chat `requestId` to make request submission and message delivery idempotent on retries.
- Requires Pages Queue producer binding `GOOGLE_CHAT_QUEUE` and separate Worker consumer `jarvis-google-chat-consumer`, with up to 100 delayed status checks (30 seconds apart) and a dead-letter queue for jobs that exhaust retries. Each invocation performs one Horde status request instead of holding a Worker open while waiting.
- Requires one new user-managed Google service account JSON Secret on the consumer Worker and the same `GOOGLE_TOKEN_ENCRYPTION_KEY` value already used by Pages.
- Adds migration `0005_google_chat_jobs.sql` to `aether-prime` only.

See `ATTIVA-GOOGLE-CHAT-QUEUE-5.24.5.md` for deployment, Queue, service-account, and Secret setup.
