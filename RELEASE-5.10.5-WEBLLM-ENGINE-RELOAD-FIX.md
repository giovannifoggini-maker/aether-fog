# AETHER 5.10.5 — WebLLM engine/model loading fix

## Root cause addressed
The screenshot reports WebLLM's runtime state error: `Model not loaded before trying to complete ChatCompletionRequest`. The prior UI could report that the module had initialized without independently making the model-reload step explicit.

## Changes
- Prefer the documented `new MLCEngine(config)` followed by `await engine.reload(modelId)` initialization path.
- Retain `CreateMLCEngine(modelId, config)` only as a compatibility fallback when the CDN module does not export the class.
- Check that the initialized engine exposes `chat.completions.create` before publishing READY status.
- Add one automatic recovery attempt: on the exact model-not-loaded state error, reload the selected model and retry the request once.
- Route both chat inference and the local connection test through the recovery helper.
- Keep Llama 3.2 1B/3B, WebLLM 0.2.86, API slots, voice, camera, radio, and Windows launcher behavior.

## Verification scope
Static checks and project unit tests are run for this package. A live WebGPU inference on the user's Windows GPU is not claimed.

## References
WebLLM documents both factory initialization and direct `MLCEngine` initialization with `await engine.reload(modelId)`: https://webllm.mlc.ai/docs/user/basic_usage.html
