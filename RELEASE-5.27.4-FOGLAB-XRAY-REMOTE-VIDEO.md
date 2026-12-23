# Release 5.27.4 — FOG XRAY + Remote Video Review

- Added FOG XRAY: AI-assisted component analysis, approximate dimensional scaling from user-entered reference measurements and an interactive oscilloscope-themed Three.js exploded view.
- Added multi-view input (up to four images), component confidence/inference labels and FOG LAB archive save.
- Completed missing old-phone LIVE BUFFER controls: visible REC indicator, queue counter, retained clip list and explicit opt-in.
- Added video-only capture (`audio:false`) with 4-second MediaRecorder clips, MIME normalization, sequential upload, owner review acknowledgements and bounded backpressure queue.
- Added AI Horde Vision importance triage (`important`, `discard`, `uncertain`); uncertain/error cases are preserved rather than deleted.
- Important event summaries are saved to FOG LAB. Original clips remain downloadable from the paired phone page during that browser session.
- Added Wake Lock request when available and clear foreground/screen-awake limitations.
- Added D1 migration 0007 for media and review metadata.
- Fixed missing DOM controls referenced by the phone recorder script, preventing the page's setup script from completing.
- Removed accidental duplicate FOG XRAY catalog/quick-action/dispatch registrations.
- Bumped release version, build IDs and cache-busting version to 5.27.4.
