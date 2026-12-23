// AETHER / JARVIS + FOG LAB 5.27.7 — release chain 5.26.9 → 5.27.0 → 5.27.1 → 5.27.2 → 5.27.3 → 5.27.4 → 5.27.5 → 5.27.6 → 5.27.7; AI Horde latency optimization: background warmup, SSE streaming, five-model worker pools, compact context, smaller output budgets and optional fail-fast queues.
self.addEventListener("install",event=>self.skipWaiting());
self.addEventListener("activate",event=>event.waitUntil(self.clients.claim()));
