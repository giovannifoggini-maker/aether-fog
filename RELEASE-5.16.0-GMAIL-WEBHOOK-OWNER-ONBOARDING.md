# AETHER/JARVIS 5.16.0 — Owner onboarding + Gmail webhook

- First-run username screen appears after reactor boot and before the JARVIS HUD is revealed.
- The owner username is recognized only when it exactly matches the server-side `FOGLABS_OWNER_CODE` Secret; all other names are members. Do not write the owner value into public repository files.
- Owner status is verified through an HMAC-signed 30-day server session, not a localStorage role flag.
- Added Google Apps Script Gmail webhook integration and Cloudflare endpoints for profile registration, webhook status, and send.
- Gmail send is never automatic: the user clicks send and approves a confirmation showing recipient, subject and message. Single recipient, plain text, no CC/BCC/attachments; Apps Script daily limit 12.
- Existing Gmail draft, copy and open-in-Gmail options remain available without configuring the webhook.
- Added deployment instructions in `COLLEGA-GMAIL-WEBHOOK.md` and the Apps Script source in `integrations/google-apps-script/Code.gs`.

## Verification

Run `npm run check:pages`, `npm run check:js`, `npm run check:python`, and `npm test`. A live Gmail delivery must still be verified after configuring the Apps Script deployment and Cloudflare Secrets.
