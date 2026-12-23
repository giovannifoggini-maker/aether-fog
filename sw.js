// AETHER / JARVIS + FOG LAB 5.27.9 — release chain 5.26.9 → 5.27.0 → 5.27.1 → 5.27.2 → 5.27.3 → 5.27.4 → 5.27.5 → 5.27.6 → 5.27.7 → 5.27.8 → 5.27.9; spoken self-identity is Aether and the spoken wake-word token is normalized to avoid self-activation.
self.addEventListener("install",event=>self.skipWaiting());
self.addEventListener("activate",event=>event.waitUntil(self.clients.claim()));
