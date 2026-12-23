import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import vm from 'node:vm';

const source = await readFile(new URL('../prime-workspace.js', import.meta.url), 'utf8');
const start = source.indexOf('  function isPrimeVoiceIntent(text) {');
const end = source.indexOf('  window.JarvisPrimeWorkspace =', start);
assert.ok(start >= 0 && end > start, 'voice intent function must exist');
const snippet = source.slice(start, end);
const context = {
  window: { JarvisPrimeManifest: [], JarvisProfessionalTools: { config: {} } },
  normalize(value) { return String(value || '').toLocaleLowerCase('it-IT').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); },
};
vm.createContext(context);
vm.runInContext(snippet, context);
const isIntent = vm.runInContext('isPrimeVoiceIntent', context);

test('FOG Micro Lab voice commands reach the module dispatcher', () => {
  for (const phrase of [
    'Aether, crea progetto per ESP32-S3 chiamato BancoSensori',
    'genera codice per ESP32-S3 che legga un sensore',
    'modifica il codice per migliorare la lettura del sensore',
    'seleziona file src/main.ino',
    'salva progetto micro',
    'verifica codice firmware',
    'aggiungi file src/sensors.cpp',
    'carica progetto firmware BancoSensori',
    'elenca progetti firmware',
    'spiega codice attivo',
  ]) assert.equal(isIntent(phrase), true, phrase);
});

test('FOG Research voice commands reach the module dispatcher', () => {
  for (const phrase of [
    'ricerca approfondita su ESP32-S3 datasheet',
    'cerca sul web protocollo I2C',
    'ricerca persona pubblica Ada Lovelace',
    'salva ultimo rapporto di ricerca',
    'mostra le fonti ultima ricerca',
    'riassumi ultima ricerca',
    'avvia ricerca',
    'apri FOG RESEARCH',
  ]) assert.equal(isIntent(phrase), true, phrase);
});

test('non-module conversation stays on the normal AI path', () => {
  for (const phrase of ['ciao Aether', 'raccontami una storia', 'spiegami cosa è un microcontrollore']) {
    assert.equal(isIntent(phrase), false, phrase);
  }
});
