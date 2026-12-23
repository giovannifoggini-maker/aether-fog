import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequestGet } from '../functions/api/ai/vision-models.js';

test('vision catalog keeps image models with zero workers and sorts online workers first', async () => {
  const previousFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ data: [
    { id: 'vision-zero', architecture: { input_modalities: ['text', 'image'] }, x_horde: { workers: 0, queued: 2 }, supported_parameters: [], top_provider: { max_completion_tokens: 1024 } },
    { id: 'vision-online', architecture: { input_modalities: ['text', 'image'] }, x_horde: { workers: 3, queued: 1 }, supported_parameters: ['response_format'], top_provider: { max_completion_tokens: 2048 } },
    { id: 'text-only', architecture: { input_modalities: ['text'] }, x_horde: { workers: 20, queued: 0 }, supported_parameters: [] }
  ] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  try {
    const response = await onRequestGet();
    const payload = await response.json();
    assert.equal(response.status, 200);
    assert.equal(payload.count, 2);
    assert.equal(payload.models[0].id, 'vision-online');
    assert.equal(payload.models[1].id, 'vision-zero');
    assert.equal(payload.models[1].workers, 0);
  } finally {
    globalThis.fetch = previousFetch;
  }
});
