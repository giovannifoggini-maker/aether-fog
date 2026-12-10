# AETHER 5.10.3 — WebLLM CSP Fix

## Root cause
The Windows local-server Content Security Policy omitted `raw.githubusercontent.com` from `connect-src`.
WebLLM 0.2.86's prebuilt model catalog sets `modelLibURLPrefix` to
`https://raw.githubusercontent.com/mlc-ai/binary-mlc-llm-libs/main/web-llm-models/` and uses
that location for its model-library WASM files. The browser therefore blocked a required model
runtime download. Cloudflare's `_headers` configuration already allowed this host; the local
server policy now does too.

## Changes
- Allowed `https://raw.githubusercontent.com` in the local server `connect-src` policy.
- Kept the pinned WebLLM version and matching model identifiers unchanged.
- Improved download error text to retain the technical browser error and list the required hosts.
- Updated app build identity and service-worker version query.

## Verification
Python syntax compilation, inline JavaScript syntax checks, and static assertions for the CSP
regression passed. A live model download and GPU inference were not performed in this environment.

## Requirements
Model download still needs Internet access. Local inference needs a WebGPU-capable browser,
compatible GPU/driver, and enough free storage and GPU memory.
