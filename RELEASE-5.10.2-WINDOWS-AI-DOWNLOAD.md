# AETHER 5.10.2 — Windows 10+ AI Download Fix

- Replaced stale Qwen 2.5 IDs with verified WebLLM prebuilt catalog IDs for Llama 3.2 1B and 3B.
- Pinned WebLLM to 0.2.86 and added CDN fallback (`esm.run` then `esm.sh`).
- Added catalog validation before starting a model download.
- Default 1B q4f32_1 model is the lower-memory option; 3B q4f32_1 is optional.
- Added storage-persistence request, GPU adapter retry, progress labels, and clearer network/GPU errors.
- Works on updated Windows 10/11 with a browser and GPU exposing WebGPU; no promise of local inference on machines without WebGPU.
- No voice dependencies are installed.

Verification: automated test suite, Python syntax, JavaScript syntax, HTML ID uniqueness and script references are checked locally. A real WebGPU download/inference test still requires a Windows PC with a compatible GPU and network connection.
