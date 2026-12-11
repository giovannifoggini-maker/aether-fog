# AETHER/JARVIS 5.16.1 — First-run profile + Gmail webhook

- A first-run username panel appears after the boot reactor animation and before the JARVIS dashboard.
- The chosen owner username is promoted to owner only when it matches the private `FOGLABS_OWNER_CODE` Secret configured in Cloudflare. Other names are members; keep the Secret value out of the repository. The owner session is HMAC-signed server-side; editing localStorage cannot grant owner access.
- Owner session uses the canonical server-side owner code so capitalization differences do not invalidate the token.
- Gmail webhook send is available only in the Cloudflare Pages deployment after Google Apps Script and Cloudflare Secrets are configured.
- JARVIS can draft an email from an explicit voice/text request (`scrivi`, `prepara`, `manda` or `invia` + mail/email), but the request only opens a draft. It never sends automatically.
- The `INVIA CON GMAIL · CONFERMA` button requires a single recipient, subject and body, then displays a second confirmation containing the complete message. Only after confirmation does the server call Apps Script/Gmail.
- The Apps Script endpoint enforces a single recipient, no CC/BCC/attachments, idempotency protection and a limit of 12 sends per day.
- Existing draft saving, copy, Gmail compose and native mail app options remain.

## Deployment

Follow `COLLEGA-GMAIL-WEBHOOK.md`. Configure these Cloudflare Secrets: `FOGLABS_OWNER_CODE`, `FOGLABS_SESSION_SECRET`, `GMAIL_WEBHOOK_URL`, and `GMAIL_WEBHOOK_SECRET`. Do not put secret values in GitHub or client-side code.

## Verification

Run `npm run check:pages`, `npm run check:js`, `npm run check:python`, and `npm test`. A real Gmail send must be tested only after the owner's Apps Script and Cloudflare secrets are configured.
