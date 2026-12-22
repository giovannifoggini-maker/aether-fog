// AETHER / JARVIS PRIME 5.27.0 — upgrade from 5.26.9; assets use versioned URLs and network-first responses.
self.addEventListener("install",event=>self.skipWaiting());
self.addEventListener("activate",event=>event.waitUntil(self.clients.claim()));
