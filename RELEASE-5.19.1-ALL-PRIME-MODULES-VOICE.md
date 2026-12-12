# AETHER / JARVIS PRIME 5.19.1 — ALL MODULES VOICE ROUTING

## Included
- Public AETHER/JARVIS site remains shared; PRIME manifest/workspace and private records require a server-verified owner session.
- D1 workspace API scopes every record to the signed owner subject and requires same-origin requests.
- Voice routes added for explicit Fog Radar searches, Fog Memory/Knowledge search, Knowledge saves, plans, automation creation/execution, backup export, simulator, and design opening.
- Custom voice automations execute only exact configured trigger phrases and the server-allowlisted actions.
- Agent Orchestrator checks the D1 workspace before making an AI provider request.
- Task records retain provider and workflow state metadata.
- FOG CAD LAB remains explicitly planned; it is not misrepresented as implemented CAD.

## Required Cloudflare setup
1. Keep the existing owner Secrets unchanged.
2. Create/attach a Cloudflare D1 database using binding `AETHER_DB`.
3. Apply `migrations/0001_memory.sql` and `migrations/0002_prime_workspace.sql` in order.
4. Redeploy Pages.

## Implemented now
- Fog Memory / Fog Knowledge private text records and search.
- Agent Orchestrator planning and persisted task checklist (planning, not autonomous external execution).
- Fog Radar explicit web queries via the existing research endpoint.
- Fog Automation for a fixed allow-list of app/module actions only.
- Fog Vault AES-GCM client-side encryption; server stores ciphertext only.
- Fog Backup export/import for PRIME workspace records.
- Fog Simulator single mass-spring-damper numerical model.
- Fog Design basic SVG artboard/export.
- Fog Network browser/backend diagnostics, without LAN scanning.
- Fog Watch on-demand health checks, not continuous monitoring.
- Fog OS overview panel.
- Existing AI, Comms outbound webhook, Audio, Vision, Translation, Control Room and 3D viewer are opened through existing modules.

## Still partial / not implemented
- No general autonomous computer-use agent or arbitrary shell execution.
- No automatic background scheduling/always-on monitoring.
- No semantic embedding/vector search in Fog Knowledge.
- No full parametric CAD/assembly engine; FOG CAD LAB is planned.
- No full multi-physics simulator; only the mass-spring-damper sample.
- No full vector editor with layers/paths; Fog Design is a basic SVG artboard.
- Fog Vision does not identify people.
- Fog Network does not scan LAN devices.
- Fog Backup is manual, not scheduled.
- Google Chat remains outbound webhook only; no conversational bot.
- D1-backed features require the `AETHER_DB` binding and migrations.

## Verification
Run `npm test`, `npm run check:js`, `npm run check:python`, and `npm run check:pages`. Hardware/browser/cloud provider behavior must still be tested in the actual deployment.
