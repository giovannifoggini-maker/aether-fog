/* FogLabs Circuit Solver 1.1.0 — educational DC solver, limited to 0–12 V. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.FogCircuitSolver = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const LED_PRESETS = Object.freeze({
    red: { label: 'Rosso', vf: 2.0 },
    amber: { label: 'Ambra', vf: 2.1 },
    yellow: { label: 'Giallo', vf: 2.1 },
    green: { label: 'Verde', vf: 2.2 },
    blue: { label: 'Blu', vf: 3.0 },
    white: { label: 'Bianco', vf: 3.0 }
  });

  function fail(message, code = 'INVALID_CIRCUIT') {
    const error = new Error(message);
    error.code = code;
    throw error;
  }

  function gaussianSolve(matrix, rhs) {
    const n = rhs.length;
    const a = matrix.map((row, i) => [...row, rhs[i]]);
    for (let col = 0; col < n; col++) {
      let pivot = col;
      for (let row = col + 1; row < n; row++) {
        if (Math.abs(a[row][col]) > Math.abs(a[pivot][col])) pivot = row;
      }
      if (Math.abs(a[pivot][col]) < 1e-18) fail('Circuito non risolvibile: controlla i collegamenti e rimuovi i nodi flottanti.', 'SINGULAR');
      if (pivot !== col) [a[pivot], a[col]] = [a[col], a[pivot]];
      const divisor = a[col][col];
      for (let j = col; j <= n; j++) a[col][j] /= divisor;
      for (let row = 0; row < n; row++) {
        if (row === col) continue;
        const factor = a[row][col];
        if (!factor) continue;
        for (let j = col; j <= n; j++) a[row][j] -= factor * a[col][j];
      }
    }
    return a.map(row => row[n]);
  }

  function solveCircuit(input) {
    if (!input || !Array.isArray(input.components) || !Array.isArray(input.wires)) fail('Schema circuito non valido.');
    if (input.components.length > 32 || input.wires.length > 64) fail('Limite didattico superato: massimo 32 componenti e 64 collegamenti.');

    const components = input.components.map((source, index) => {
      const c = { ...source, id: String(source.id || `c${index + 1}`), type: String(source.type || '') };
      if (!['battery', 'resistor', 'led', 'switch'].includes(c.type)) fail(`Componente non supportato: ${c.type || 'sconosciuto'}.`);
      if (c.type === 'battery') {
        c.value = Number(c.value ?? 5);
        if (!Number.isFinite(c.value) || c.value < 0.1 || c.value > 12) fail('La sorgente virtuale deve essere compresa tra 0,1 e 12 V.');
      } else if (c.type === 'resistor') {
        c.value = Number(c.value ?? 220);
        if (!Number.isFinite(c.value) || c.value < 1 || c.value > 1e6) fail('Il resistore deve essere compreso tra 1 Ω e 1 MΩ.');
      } else if (c.type === 'led') {
        c.color = LED_PRESETS[c.color] ? c.color : 'red';
        c.vf = Number(c.vf ?? LED_PRESETS[c.color].vf);
        if (!Number.isFinite(c.vf) || c.vf < 1 || c.vf > 3.6) fail('La caduta del LED deve essere compresa tra 1 e 3,6 V.');
      } else {
        c.closed = c.closed !== false;
      }
      return c;
    });

    const ids = new Set();
    for (const c of components) {
      if (ids.has(c.id)) fail('Sono presenti identificativi componente duplicati.');
      ids.add(c.id);
    }
    const batteries = components.filter(c => c.type === 'battery');
    if (batteries.length !== 1) fail('Inserisci una sola sorgente DC virtuale per circuito.');
    const battery = batteries[0];

    const parent = new Map();
    const pin = key => {
      if (!parent.has(key)) parent.set(key, key);
      return key;
    };
    const find = key => {
      pin(key);
      let p = parent.get(key);
      while (p !== parent.get(p)) p = parent.get(p);
      let current = key;
      while (parent.get(current) !== p) {
        const next = parent.get(current);
        parent.set(current, p);
        current = next;
      }
      return p;
    };
    const union = (a, b) => {
      const ra = find(a), rb = find(b);
      if (ra !== rb) parent.set(ra, rb);
    };
    const pinA = c => pin(`${c.id}:a`);
    const pinB = c => pin(`${c.id}:b`);
    for (const c of components) { pinA(c); pinB(c); }
    for (const wire of input.wires) {
      const a = String(wire.a || wire.from || '');
      const b = String(wire.b || wire.to || '');
      if (!parent.has(a) || !parent.has(b)) fail('Un collegamento punta a un terminale inesistente.');
      union(a, b);
    }
    for (const c of components.filter(item => item.type === 'switch' && item.closed)) union(pinA(c), pinB(c));

    const positive = find(pinA(battery));
    const negative = find(pinB(battery));
    if (positive === negative) fail('CORTOCIRCUITO: i due poli della sorgente sono collegati direttamente.', 'SHORT_CIRCUIT');

    const passive = components.filter(c => c.type === 'resistor' || c.type === 'led');
    const adjacency = new Map();
    const addAdj = (a, b) => {
      if (!adjacency.has(a)) adjacency.set(a, new Set());
      if (!adjacency.has(b)) adjacency.set(b, new Set());
      adjacency.get(a).add(b); adjacency.get(b).add(a);
    };
    for (const c of passive) addAdj(find(pinA(c)), find(pinB(c)));

    const connected = new Set([positive, negative]);
    const queue = [positive, negative];
    while (queue.length) {
      const current = queue.shift();
      for (const next of adjacency.get(current) || []) {
        if (!connected.has(next)) { connected.add(next); queue.push(next); }
      }
    }
    const sourcePath = (() => {
      const visited = new Set([positive]);
      const pending = [positive];
      while (pending.length) {
        const current = pending.shift();
        if (current === negative) return true;
        for (const next of adjacency.get(current) || []) if (!visited.has(next)) { visited.add(next); pending.push(next); }
      }
      return false;
    })();

    const componentResults = [];
    if (!sourcePath) {
      for (const c of components) {
        if (c.type === 'battery') componentResults.push({ id: c.id, type: c.type, voltage: c.value, current: 0, power: 0, state: 'SORGENTE' });
        else if (c.type === 'switch') componentResults.push({ id: c.id, type: c.type, voltage: 0, current: 0, power: 0, state: c.closed ? 'CHIUSO' : 'APERTO' });
        else componentResults.push({ id: c.id, type: c.type, voltage: null, current: 0, power: 0, state: 'NESSUN PERCORSO CHIUSO' });
      }
      return { status: 'open', message: 'CIRCUITO APERTO · manca un percorso completo tra i poli della sorgente.', sourceVoltage: battery.value, sourceCurrent: 0, sourcePower: 0, totalDissipation: 0, ledOn: 0, components: componentResults, warnings: ['Controlla i collegamenti e gli interruttori.'] };
    }

    const ground = negative;
    const nodes = [...connected].filter(node => node !== ground);
    const nodeIndex = new Map(nodes.map((node, index) => [node, index]));
    const sourceIndex = nodes.length;
    const totalUnknowns = nodes.length + 1;
    const ledActive = new Map(passive.filter(c => c.type === 'led').map(c => [c.id, true]));
    let solution = null;
    const voltageAt = (node, values = solution) => node === ground ? 0 : values[nodeIndex.get(node)] || 0;

    function solveState() {
      const matrix = Array.from({ length: totalUnknowns }, () => Array(totalUnknowns).fill(0));
      const rhs = Array(totalUnknowns).fill(0);
      function stamp(a, b, conductance, offset = 0) {
        const ia = a === ground ? -1 : nodeIndex.get(a);
        const ib = b === ground ? -1 : nodeIndex.get(b);
        if (ia < 0 && ib < 0) return;
        if (ia >= 0) {
          matrix[ia][ia] += conductance;
          if (ib >= 0) matrix[ia][ib] -= conductance;
          rhs[ia] += conductance * offset;
        }
        if (ib >= 0) {
          matrix[ib][ib] += conductance;
          if (ia >= 0) matrix[ib][ia] -= conductance;
          rhs[ib] -= conductance * offset;
        }
      }
      for (const c of passive) {
        const a = find(pinA(c)), b = find(pinB(c));
        if (!connected.has(a) || !connected.has(b) || a === b) continue;
        if (c.type === 'resistor') stamp(a, b, 1 / c.value, 0);
        else if (ledActive.get(c.id)) stamp(a, b, 1 / 12, c.vf);
        else stamp(a, b, 1e-8, 0);
      }
      const p = nodeIndex.get(positive);
      const n = negative === ground ? -1 : nodeIndex.get(negative);
      matrix[p][sourceIndex] += 1;
      matrix[sourceIndex][p] += 1;
      if (n >= 0) { matrix[n][sourceIndex] -= 1; matrix[sourceIndex][n] -= 1; }
      rhs[sourceIndex] = battery.value;
      return gaussianSolve(matrix, rhs);
    }

    for (let iteration = 0; iteration < 16; iteration++) {
      solution = solveState();
      let changed = false;
      for (const c of passive.filter(item => item.type === 'led')) {
        const vd = voltageAt(find(pinA(c))) - voltageAt(find(pinB(c)));
        const current = ledActive.get(c.id) ? (vd - c.vf) / 12 : vd / 1e8;
        const nextState = ledActive.get(c.id) ? !(vd < c.vf - 0.035 || current < -1e-8) : vd > c.vf + 0.015;
        if (nextState !== ledActive.get(c.id)) { ledActive.set(c.id, nextState); changed = true; }
      }
      if (!changed) break;
    }
    solution = solveState();

    const supplyCurrent = Math.max(0, -(solution[sourceIndex] || 0));
    const sourcePower = battery.value * supplyCurrent;
    let totalDissipation = 0;
    let ledOn = 0;
    const warnings = [];
    for (const c of components) {
      if (c.type === 'battery') {
        componentResults.push({ id: c.id, type: c.type, voltage: c.value, current: supplyCurrent, power: sourcePower, state: 'ATTIVA' });
      } else if (c.type === 'switch') {
        componentResults.push({ id: c.id, type: c.type, voltage: 0, current: null, power: 0, state: c.closed ? 'CHIUSO' : 'APERTO' });
      } else {
        const a = find(pinA(c)), b = find(pinB(c));
        if (!connected.has(a) || !connected.has(b)) {
          componentResults.push({ id: c.id, type: c.type, voltage: null, current: 0, power: 0, state: 'NON COLLEGATO' });
          continue;
        }
        const voltage = voltageAt(a) - voltageAt(b);
        let current = 0, power = 0, state = 'ATTIVO';
        if (a === b) state = 'BYPASS';
        else if (c.type === 'resistor') {
          current = voltage / c.value;
          power = Math.abs(voltage * current);
          if (power > 0.25) warnings.push(`${c.id}: dissipazione ${power.toFixed(3)} W oltre 0,25 W di riferimento didattico.`);
        } else {
          const on = !!ledActive.get(c.id);
          current = on ? Math.max(0, (voltage - c.vf) / 12) : Math.abs(voltage / 1e8);
          power = on ? Math.max(0, voltage * current) : 0;
          state = on ? 'ACCESO' : 'SPENTO / INVERSO';
          if (on) ledOn++;
          if (current > 0.02) warnings.push(`${c.id}: corrente LED ${(current * 1000).toFixed(2)} mA oltre il riferimento didattico di 20 mA.`);
        }
        totalDissipation += power;
        componentResults.push({ id: c.id, type: c.type, voltage, current, power, state, ...(c.type === 'led' ? { brightness: Math.min(1, current / 0.02), color: c.color } : {}) });
      }
    }
    if (supplyCurrent > 0.5) warnings.push(`Corrente totale elevata: ${(supplyCurrent * 1000).toFixed(1)} mA. Verifica la topologia nel simulatore.`);
    if (Math.abs(sourcePower - totalDissipation) > Math.max(0.002, sourcePower * 0.08)) warnings.push('Bilancio di potenza approssimato: il modello LED usa una caduta diretta semplificata.');
    return {
      status: warnings.length ? 'warning' : 'ok',
      message: warnings.length ? 'SIMULAZIONE COMPLETATA · ATTENZIONE AI RILIEVI.' : 'SIMULAZIONE COMPLETATA · CIRCUITO RISOLTO.',
      sourceVoltage: battery.value, sourceCurrent: supplyCurrent, sourcePower, totalDissipation, ledOn, components: componentResults, warnings,
      nodeVoltages: Object.fromEntries([...connected].map(node => [node, voltageAt(node)]))
    };
  }

  return Object.freeze({ solveCircuit, LED_PRESETS, version: '1.1.0' });
});
