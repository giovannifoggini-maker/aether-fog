# JARVIS PRIME 5.26.2 — Persistent Camera, OK Gesture & Integrated 3D Hand Control

- The background camera remains active while navigating the main app and PRIME modules; it stops on an explicit voice command, the visible stop control, camera-track revocation/disconnect, or page unload.
- Switching to the 3D viewer now opens a same-origin iframe overlay inside the existing app document. The parent camera stream survives and shares only normalized hand landmarks through postMessage; camera frames are never sent to the viewer.
- The 3D viewer supports open-palm rotation, pinch-drag translation and two-open-hand scaling.
- A stable OK sign (thumb and index forming a circle, the other three fingers extended) submits only a non-empty text draft in the chat form. It requires a hold, then a neutral hand pose to re-arm; it never submits an empty message.
- Hand landmark smoothing and 30 fps capture targets improve pointer and CAD fluidity. Actual tracking speed remains device/GPU dependent.
- Camera acknowledgement speech is briefly ignored by speech recognition to prevent the assistant's own confirmation from being interpreted as a user command.
- Both root and public entrypoints are synchronized.

Manual verification still required with a real webcam/browser, especially the 3D iframe's MediaPipe hand movement and gesture-send timing.
