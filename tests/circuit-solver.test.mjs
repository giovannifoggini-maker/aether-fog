import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../fog-circuit-solver.js', import.meta.url), 'utf8');
const context = { module: { exports: {} }, globalThis: {} };
vm.runInNewContext(source, context, { filename: 'fog-circuit-solver.js' });
const solver = context.module.exports;

function seriesLed({ voltage = 5, resistor = 220, vf = 2, reversed = false, closed = true } = {}) {
  const components = [
    { id: 'B1', type: 'battery', value: voltage },
    { id: 'R1', type: 'resistor', value: resistor },
    { id: 'L1', type: 'led', color: 'red', vf },
    { id: 'S1', type: 'switch', closed }
  ];
  const wires = [
    { id: 'W1', a: 'B1:a', b: 'R1:a' },
    { id: 'W2', a: 'R1:b', b: reversed ? 'L1:b' : 'L1:a' },
    { id: 'W3', a: reversed ? 'L1:a' : 'L1:b', b: 'S1:a' },
    { id: 'W4', a: 'S1:b', b: 'B1:b' }
  ];
  return { components, wires };
}

test('5 V / 220 ohm / red LED series circuit resolves branch V/A/W', () => {
  const result = solver.solveCircuit(seriesLed());
  assert.equal(result.status, 'ok');
  assert.equal(result.ledOn, 1);
  assert.ok(Math.abs(result.sourceCurrent - 0.01293103448) < 1e-8);
  assert.ok(Math.abs(result.totalDissipation - result.sourcePower) < 1e-8);
  const resistor = result.components.find((row) => row.id === 'R1');
  assert.ok(Math.abs(resistor.voltage - 2.844827586) < 1e-6);
  assert.ok(resistor.power > 0);
});

test('open switch reports an open circuit and zero current', () => {
  const result = solver.solveCircuit(seriesLed({ closed: false }));
  assert.equal(result.status, 'open');
  assert.equal(result.sourceCurrent, 0);
  assert.equal(result.ledOn, 0);
});

test('direct battery pole connection is rejected as a short circuit', () => {
  const circuit = { components: [{ id: 'B1', type: 'battery', value: 5 }], wires: [{ a: 'B1:a', b: 'B1:b' }] };
  assert.throws(() => solver.solveCircuit(circuit), (error) => error.code === 'SHORT_CIRCUIT');
});

test('parallel resistors report the total source current and each branch current', () => {
  const components = [
    { id: 'B1', type: 'battery', value: 5 },
    { id: 'R1', type: 'resistor', value: 220 },
    { id: 'R2', type: 'resistor', value: 220 }
  ];
  const wires = [
    { a: 'B1:a', b: 'R1:a' }, { a: 'B1:a', b: 'R2:a' },
    { a: 'R1:b', b: 'B1:b' }, { a: 'R2:b', b: 'B1:b' }
  ];
  const result = solver.solveCircuit({ components, wires });
  assert.ok(Math.abs(result.sourceCurrent - 5 / 110) < 1e-8);
  for (const id of ['R1', 'R2']) {
    const branch = result.components.find((row) => row.id === id);
    assert.ok(Math.abs(branch.current - 5 / 220) < 1e-8);
  }
});

test('reversed LED remains off in the simplified DC model', () => {
  const result = solver.solveCircuit(seriesLed({ reversed: true }));
  const led = result.components.find((row) => row.id === 'L1');
  assert.equal(result.ledOn, 0);
  assert.equal(led.state, 'SPENTO / INVERSO');
  assert.ok(result.sourceCurrent < 1e-6);
});

test('isolated components are reported instead of silently omitted', () => {
  const result = solver.solveCircuit({
    components: [
      { id: 'B1', type: 'battery', value: 5 },
      { id: 'R1', type: 'resistor', value: 220 },
      { id: 'R2', type: 'resistor', value: 1000 }
    ],
    wires: [{ a: 'B1:a', b: 'R1:a' }, { a: 'R1:b', b: 'B1:b' }]
  });
  const isolated = result.components.find((row) => row.id === 'R2');
  assert.equal(isolated.state, 'NON COLLEGATO');
  assert.equal(isolated.current, 0);
});

test('solver enforces one virtual source and the 0.1–12 V safety range', () => {
  assert.throws(() => solver.solveCircuit({ components: [{ id: 'B1', type: 'battery', value: 12.1 }], wires: [] }));
  assert.throws(() => solver.solveCircuit({ components: [{ id: 'B1', type: 'battery', value: 5 }, { id: 'B2', type: 'battery', value: 3 }], wires: [] }));
});

test('virtual LED overcurrent is surfaced as a warning, not silently accepted', () => {
  const result = solver.solveCircuit(seriesLed({ resistor: 100 }));
  assert.ok(result.warnings.some((warning) => warning.includes('corrente LED')));
  assert.ok(result.components.find((row) => row.id === 'L1').current > 0.02);
});

test('virtual resistor dissipation above the educational reference is surfaced', () => {
  const result = solver.solveCircuit(seriesLed({ voltage: 12, resistor: 10 }));
  const resistor = result.components.find((row) => row.id === 'R1');
  assert.ok(resistor.power > 0.25);
  assert.ok(result.warnings.some((warning) => warning.includes('dissipazione')));
});
