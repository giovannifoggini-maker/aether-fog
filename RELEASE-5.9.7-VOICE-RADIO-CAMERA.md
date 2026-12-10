AETHER / JARVIS 5.9.7 — VOICE, RADIO & CAMERA PATCH

- Added a persistent CAMBIA VOCE shortcut beside the main controls. It opens the voice settings and focuses the active system or neural voice selector.
- Radio Browser search and station-click routes are now available as Cloudflare Pages Functions as well as through the local Python server.
- Radio playback now reports buffering, actual playback, and media stream errors more clearly. HTTPS deployments relay HTTP-only station streams through a same-origin Cloudflare Function to avoid mixed-content blocking.
- Camera startup checks secure-context support, retries the alternate camera facing mode, waits for a real video frame, and keeps the preview available if the optional object-recognition model cannot load.
- Camera model scripts can be retried after a failed download; WebGL falls back to CPU; camera switching always restarts with the selected facing mode.
- Camera stream shutdown, animation frames, and device disconnection are handled more safely.

Camera access still requires an explicit browser permission and HTTPS (or localhost). Object recognition downloads TensorFlow.js and COCO-SSD from their CDN on first use; the camera preview itself remains available if those optional libraries cannot be reached.
