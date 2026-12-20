// AETHER / JARVIS PRIME 5.26.5 — assets use versioned URLs and network-first responses.
self.addEventListener("install",event=>self.skipWaiting());
self.addEventListener("activate",event=>event.waitUntil(self.clients.claim()));
