# RELEASE 5.26.8 — DEDICATED JARVIS LOCAL AGENT PORT

- Moved FOG DESKTOP PILOT from `127.0.0.1:8765` to the dedicated `127.0.0.1:18765` endpoint.
- Updated both source and published HTML copies, Cloudflare Pages headers, and the local AETHER server CSP.
- Bumped desktop agent service build to `1.0.1` and project version to `5.26.8`.
- Left unrelated local development ports unchanged.
- Added regression coverage to prevent the browser client and local service from drifting apart.
