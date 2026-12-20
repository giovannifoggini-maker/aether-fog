# Release 5.25.9 — Background Camera & Air Pointer

Introduces explicit voice-controlled hand tracking without opening the camera panel, a persistent privacy indicator with a stop control, swipe navigation between in-page PRIME workspaces, and an air pointer that can select only PRIME navigation targets with a sustained pinch.

Background mode processes hand landmarks locally at a reduced camera resolution and skips optional object detection to reduce load. It does not activate on page load. A hidden-tab transition or page unload stops the stream; the camera is not silently restarted.

Commands:
- `Jarvis, attiva la camera`
- `Jarvis, attiva la videocamera`
- `Jarvis, spegni la camera`
- `Jarvis, disattiva la videocamera`

Gestures:
- Open palm + swipe left: next eligible in-page PRIME module.
- Open palm + swipe right: previous eligible in-page PRIME module.
- Index fingertip: move the Air Pointer.
- Thumb-index pinch held for about 320 ms: select a PRIME module navigation button/link under the pointer.

The full camera preview remains available through the normal Vision panel. Navigation to a separate document (for example the standalone 3D viewer) may end the camera stream, as required by browser page lifecycle behavior.
