# Release 5.27.9 — FOG LAB Voice Module Integration

- Added direct voice routing for FOG MICRO LAB project creation, AI code generation/modification, file selection/addition, code explanation, static preflight, save, export, listing and loading.
- The active Micro Lab project is restored after leaving and reopening the module.
- Added direct voice routing for FOG RESEARCH searches, public/professional person lookups, synthesis readout, source-link readout and report saving.
- Added additional voice recognition for Aether-prefixed commands and explicit module actions before regular AI chat fallback.
- Existing voice calls to real FOG CIRCUITS Lab calculations remain connected.
- Added Node command-dispatch tests and Python module contract tests.
- Updated release/cache metadata to 5.27.9 and synchronized Cloudflare Pages assets.

Limitations: build preflight remains a static source check, not a native Arduino/ESP-IDF build. Web search results are sourced snippets and require opening original sources for verification. Hardware/compiler/AI-account testing remains environment-dependent.
