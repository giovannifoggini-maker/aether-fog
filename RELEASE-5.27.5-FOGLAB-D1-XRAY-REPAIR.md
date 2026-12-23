# Release 5.27.5 — Remote Lab Camera D1 repair + FOG XRAY repair

## Remote Lab Camera
- Detects missing optional video-review columns with `PRAGMA table_info` and adds only the missing columns.
- Runs schema repair only after validating the phone session or owner authentication.
- Caches a successful schema check for the Worker isolate to avoid a `PRAGMA` on each frequent phone status poll.
- Keeps the base table requirement explicit: `migrations/0006_remote_camera.sql` must exist in the `AETHER_DB` database (`aether-prime-prod`). Do not rerun `0007`.

## FOG XRAY
- Reads the saved AI Horde slot, including the active saved slot fallback.
- Lists all AI Horde models with image input; models with live workers are preferred but compatible zero-worker models remain selectable and are marked as queued/possibly delayed.
- Retries once with a shorter JSON-only correction prompt if the first model response is not a valid component list.
- Keeps the pinned Three.js viewer and interactive 2D oscilloscope-style fallback when WebGL/CDN is unavailable.
- Shows clearer diagnostics for missing AI Horde credentials, unavailable compatible models, malformed model output, and upstream errors.

## Verification
381 Python tests and 67 Node.js tests passed. Python compilation, JavaScript checks, and Cloudflare Pages asset/function synchronization passed. Real user D1 credentials, AI Horde workers, physical phone camera, and browser WebGL were not available for end-to-end testing.
