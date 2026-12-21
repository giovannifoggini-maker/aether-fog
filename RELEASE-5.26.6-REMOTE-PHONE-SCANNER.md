# JARVIS PRIME 5.26.6 — Remote Phone Scanner, Multi-Object & Recording Analysis

## Added
- Secondary-phone camera page at `/phone-camera.html`, paired to the owner's active JARVIS session with a one-time QR/code.
- Manual snapshot transfer and optional automatic snapshots every four seconds; no continuous video stream.
- Local object detection on each received phone photo, with multiple bounding boxes and a per-category count summary.
- Explicit AI vision analysis can use the latest phone photo, after the owner presses the AI analysis button.
- Local video-recording analysis samples multiple frames and reports object detections with timestamps.
- Camera preview hides the Air Pointer dot while hand/body tracking overlays remain visible.
- Reduced analysis input dimensions and object inference cadence to limit UI lag.

## Fixed
- Correctly preserve a caller-supplied snapshot when preparing the AI vision request (remote phone image is no longer silently replaced by the desktop camera).
- Fixed JPEG data URL validation in the desktop page.
- Separate remote-photo bounding-box drawing from the live-camera overlay, so scanning a phone photo does not alter the active hand-tracking overlay.
- Phone status check now authenticates with the paired phone capability token instead of incorrectly requiring the desktop owner bearer token.
- Video seek listeners are attached before seeking, preventing missed `seeked` events during recording analysis.

## Cloudflare setup required
- Keep the existing D1 binding `AETHER_DB`; do not bind this feature to `GOOGLE_DB`.
- Apply `migrations/0006_remote_camera.sql` to the exact D1 database connected as `AETHER_DB`.
- Deploy the Pages project with the `functions/` directory at the project root and `public/` as the build output directory.
- Open `/phone-camera.html` on the second phone through the same HTTPS host using the QR/link generated in JARVIS.

## Limits / privacy
- The second phone sends compressed still images only when the shutter is pressed, or when optional auto-scan is enabled. This release does not stream live video.
- A single unconsumed frame is buffered in D1 and cleared when desktop JARVIS polls it; expired sessions are cleaned during the next pairing creation.
- The desktop analyzes incoming images locally using the COCO-SSD Lite categories. Deeper AI analysis is a separate explicit action and sends only the selected snapshot to the configured vision provider.
- Camera and recording analysis still need a real-device browser test; automated checks do not prove physical camera compatibility.
