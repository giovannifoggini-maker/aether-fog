# JARVIS PRIME 5.20.1 — Workspace Buttons Fix

## Root cause

The 5.20.0 owner manifest exposed FOG CAD LAB (`cad-lab`), FOG DATA LAB (`data-lab`) and FOG CIRCUITS LAB (`circuits`) as workspace modules, but the client-side `MODULES` registry in `public/prime-workspace.js` did not contain those IDs. `beginPanel()` rejected each module before any renderer ran. The card handler therefore appeared to do nothing apart from an unhandled rejected promise.

## Changes

- Registered `cad-lab`, `data-lab` and `circuits` in the workspace module registry.
- Moved owner status validation and `beginPanel()` into the protected `open()` try/catch, returning an explicit `{ ok: false, message }` on failure.
- Updated the dynamic button helper to catch both synchronous exceptions and rejected promises, show a visible PRIME notice, and prevent duplicate clicks while an action is pending.
- Synchronized root `prime-workspace.js` with the deployed `public/prime-workspace.js`.
- Updated `check:js` to syntax-check both copies.
- Added regression tests that compare all workspace IDs in the server manifest against the frontend registry.

## Verification boundaries

Python tests, Node tests, syntax checks and the Cloudflare Pages asset check pass locally. Real browser click tests, WebGL rendering, D1 save/load and file downloads must still be verified on the deployed Cloudflare site.
