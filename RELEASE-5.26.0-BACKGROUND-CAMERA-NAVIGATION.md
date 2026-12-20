# Release 5.26.0 — Background Camera Navigation

### Voice control
- Recognizes explicit Italian voice commands to start the webcam in the background without opening the Vision modal.
- Recognizes voice stop commands and preserves the visible stop control.

### Navigation
- Background camera mode is restricted to open-palm horizontal swipes for previous/next PRIME module navigation.
- Pinch is reserved for the Air Pointer click gesture.
- Static shortcut poses remain available only in the manual Vision panel and cannot trigger module launches in background mode.
- Air Pointer can highlight and select PRIME cards, PRIME launch/close controls, and the manual navigation toolbar.

### Performance and lifecycle
- Camera status indicator avoids repeated DOM writes when the message is unchanged.
- Background video continues to use hand tracking only; no object detector is loaded in background mode.
- Camera is stopped when the page is hidden or unloaded and is never restarted without an explicit user command.

### Verification
- Python unit tests: 295 passed.
- Node tests: 51 passed.
- Inline JavaScript syntax: passed.
- Cloudflare Pages build check: passed.
- Python compile checks: passed.
- Physical webcam behavior remains to be verified on the user's device/browser.
