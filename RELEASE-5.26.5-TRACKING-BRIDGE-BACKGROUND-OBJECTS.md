# Release 5.26.5

### Fixed
- Fixed the `postHandLandmarksToPrimeViewer is not defined` runtime error by replacing cross-IIFE function calls with a window-level hand-landmarks event bridge.
- PRIME Viewer now receives the latest normalized hand snapshot when its iframe loads.

### Added
- Optional local background-object analysis using the existing COCO-SSD Lite detector.
- Voice commands to start continuous background analysis, stop it without stopping the camera, and run a one-shot background scan.
- Separate background object HUD and bounding-box overlay.
- Person class excluded from object results; no identity recognition.
- Inference throttled separately from hand tracking to reduce camera pipeline contention.
