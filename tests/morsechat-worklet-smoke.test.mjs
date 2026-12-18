import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const root = new URL('../public/', import.meta.url);
const workletSource = await readFile(new URL('morse-worklet.js', root), 'utf8');
const coreSource = await readFile(new URL('decoder-core.js', root), 'utf8');
const messages = [];
let Processor;
class WorkletBase {
  constructor() {
    this.port = { onmessage: null, postMessage: message => messages.push(message) };
  }
}
vm.runInNewContext(workletSource, {
  AudioWorkletProcessor: WorkletBase,
  registerProcessor: (name, processor) => {
    assert.equal(name, 'morse-tone-detector');
    Processor = processor;
  },
  sampleRate: 48000,
  Math,
  Float32Array,
  Number
});
assert.ok(Processor, 'real-time processor registered');
const processor = new Processor();
processor.port.onmessage({ data: { type: 'config', frequency: 650, sensitivity: 55 } });

const pcm = [];
const sampleRate = 48000;
const dot = 1.2 / 12;
const actualToneHz = 690; // modest offset from the selected 650 Hz target
function segment(on, duration) {
  const count = Math.round(sampleRate * duration);
  for (let i = 0; i < count; i++) {
    pcm.push(on ? 0.4 * Math.sin(2 * Math.PI * actualToneHz * pcm.length / sampleRate) : 0);
  }
}
const letters = ['...', '---', '...'];
for (let li = 0; li < letters.length; li++) {
  const pattern = letters[li];
  for (let si = 0; si < pattern.length; si++) {
    segment(true, pattern[si] === '.' ? dot : 3 * dot);
    if (si < pattern.length - 1) segment(false, dot);
  }
  if (li < letters.length - 1) segment(false, 3 * dot);
}
segment(false, 0.1); // trailing silence closes the final pulse, as a live receiver would

for (let offset = 0; offset < pcm.length; offset += 128) {
  const frame = Float32Array.from(pcm.slice(offset, offset + 128));
  processor.process([[frame]], [[new Float32Array(128)]]);
}
const edges = messages.filter(message => message.type === 'edge')
  .map(message => ({ active: message.active, t: message.t }));
assert.ok(edges.length >= 18, 'real-time worklet produces pulse edges');
const sandbox = { window: {}, Math, Number, Object, String, Float32Array };
vm.runInNewContext(coreSource, sandbox);
assert.equal(sandbox.window.FogSignalDecoder.eventsToMorse(edges, 12), '... --- ...',
  'real-time audio worklet detects a slightly detuned SOS tone');
console.log('FogSignal live AudioWorklet smoke test passed');
