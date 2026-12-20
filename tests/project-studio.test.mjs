import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../prime-project-studio.js', import.meta.url), 'utf8');
const sandbox = { window: {}, Object, Set, Map, Math, Date, Blob, URL, Number, String, Array, JSON, RegExp, Error, Promise };
vm.runInNewContext(source, sandbox, { filename: 'prime-project-studio.js' });
const studio = sandbox.window.JarvisPrimeProjectStudio;

test('Project Studio registers ten unique tools', () => {
  assert.ok(studio);
  assert.equal(studio.ids.length, 10);
  assert.equal(new Set(studio.ids).size, 10);
});

test('Project Studio exposes a renderer for every unique tool', () => {
  for (const id of studio.ids) assert.equal(studio.handles(id), true, id);
  assert.equal(studio.handles('fog-project-blueprint-old'), false);
});
