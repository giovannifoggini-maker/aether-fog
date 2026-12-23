// AETHER / JARVIS + FOG LAB 5.28.0 — release chain 5.26.9 → 5.27.0 → 5.27.1 → 5.27.2 → 5.27.3 → 5.27.4 → 5.27.5 → 5.27.6 → 5.27.7 → 5.27.8 → 5.27.9 → 5.28.0; unified FOG LAB departments with Aether voice-dispatched modules.
self.addEventListener("install",event=>self.skipWaiting());
self.addEventListener("activate",event=>event.waitUntil(self.clients.claim()));
