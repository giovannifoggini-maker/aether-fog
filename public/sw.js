// AETHER / JARVIS + FOG LAB 5.27.2 — upgrade chain from 5.26.9 via 5.27.0; assets use versioned URLs and network-first responses.
self.addEventListener("install",event=>self.skipWaiting());
self.addEventListener("activate",event=>event.waitUntil(self.clients.claim()));
