# AETHER 5.10.4 — System Prompt Order Fix

## Root cause
The chat builder could send more than one `system` message. The main prompt was first, but the memory-recall helper could append a second `system` message, and `browserCompletion()` inserted the temporal instruction as another separate `system` message. WebLLM rejects a conversation when a system prompt is not the first message.

## Changes
- Added `normalizeChatMessages()` in the browser client.
- Merged the main prompt, memory-recall instructions, and temporal instructions into one `system` message at index `0`.
- Preserved user/assistant turn order and filtered unsupported roles before local or remote inference.
- Applied the same system-message consolidation in the Windows Python server for remote API slots.
- Kept the local Llama models, eight custom API slots, voice selection, radio, and camera modules unchanged.
- Updated app build identity and service-worker cache key.

## Verification
- Python syntax compilation.
- JavaScript syntax check for every inline script in `index.html`.
- Full Python unit-test suite, including regressions for multiple system messages and long histories.

## Runtime note
The error shown in the screenshot is addressed at the message-construction layer. Actual inference still depends on the selected model being downloaded and a compatible WebGPU device when local mode is selected.
