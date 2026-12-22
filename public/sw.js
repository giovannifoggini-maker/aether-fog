// AETHER / JARVIS + FOG LAB 5.27.3 — release chain 5.26.9 → 5.27.0 → 5.27.1 → 5.27.2 → 5.27.3; dedicated MorseChat Chrome window, FOG LAB wiring map, versioned assets and network-first responses.
self.addEventListener("install",event=>self.skipWaiting());
self.addEventListener("activate",event=>event.waitUntil(self.clients.claim()));
