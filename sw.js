// AETHER / JARVIS + FOG LAB 5.27.4 — release chain 5.26.9 → 5.27.0 → 5.27.1 → 5.27.2 → 5.27.3 → 5.27.4; FOG XRAY oscilloscope exploded view, remote phone video review queue, video-only recording and workshop archive.
self.addEventListener("install",event=>self.skipWaiting());
self.addEventListener("activate",event=>event.waitUntil(self.clients.claim()));
