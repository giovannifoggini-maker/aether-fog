import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const index = read('index.html');
const workspace = read('prime-workspace.js');
const agent = read('desktop_agent.py');
const pkg = JSON.parse(read('package.json'));
const pwa = JSON.parse(read('manifest.webmanifest'));

test('release identifies the Game Objective Tracker build and companion', () => {
  assert.equal(pkg.version, '5.31.4');
  assert.equal(pwa.version, '5.31.4');
  assert.match(agent, /BUILD = "1\.5\.1"/);
});

test('all-games tracker is an explicit read-only mode for the active game window', () => {
  assert.match(workspace, /game_observer/);
  assert.match(workspace, /FOG GAME OBJECTIVE TRACKER/);
  assert.match(workspace, /targetSelect\.value='active_game'/);
  assert.match(agent, /mode == "game_observer" and target_app != "active_game"/);
  assert.match(agent, /elif mode == "game_observer"[\s\S]*?sola osservazione/);
  assert.match(agent, /if COMPUTER_AUTOPILOT_MODE == "game_observer":[\s\S]*?non invia tasti, mouse o clic/);
});

test('objective tracking reads mission HUD, waypoint and progress but rejects aim assistance', () => {
  assert.match(index, /TRACKING CONSENTITO: leggi obiettivi di missione/);
  assert.match(index, /progressPercent/);
  assert.match(index, /non identificare, seguire, localizzare o marcare esseri viventi o personaggi di gioco/);
  assert.match(index, /Nessuna funzione aimbot o target-lock/);
  assert.match(index, /quest_item\|collectible\|resource\|exit\|door\|switch\|terminal\|landmark\|interactable/);
  assert.match(index, /Non leggere mirini\/crosshair come bersagli/);
  assert.match(workspace, /updateGameObjective\(parsed\.objective,parsed\.observation,parsed\.nextStep\)/);
  assert.match(workspace, /FOG SCENE MARKERS/);
  assert.match(workspace, /allowedTypes=new Set\(\['quest_item','collectible','resource','exit','door','switch','terminal','landmark','interactable'\]\)/);
  assert.match(workspace, /excludedEntityPattern/);
  assert.match(workspace, /!excludedEntityPattern\.test/);
});

test('observer loop never sends input actions to the desktop companion', () => {
  const loop = workspace.match(/async function runAutopilot\(\)\{[\s\S]*?\n    \}\n    async function startAutopilot/)?.[0] || '';
  assert.match(loop, /if\(mode==='game_observer'\)/);
  const observer = loop.match(/if\(mode==='game_observer'\)\{[\s\S]*?\n          \}/)?.[0] || '';
  assert.ok(observer.includes("actionType!=='observe'"));
  assert.ok(observer.includes('await delay(10000)'));
  assert.doesNotMatch(observer, /computerAutopilotAction/);
});

test('voice command routes Game Tracker without enabling game input', () => {
  assert.match(workspace, /state\.pendingComputerMode='game_observer'/);
  assert.match(workspace, /state\.pendingComputerTargetApp='active_game'/);
  assert.match(workspace, /FOG GAME OBJECTIVE TRACKER pronto/);
});

test('observer consent and start controls clearly state that no game input is sent', () => {
  assert.match(workspace, /AUTORIZZO JARVIS, PER QUESTA SOLA MISSIONE, A INVIARE GLI SNAPSHOT DELLO SCHERMO AL MODELLO VISION SELEZIONATO PER LEGGERE OBIETTIVI, WAYPOINT E PROGRESSI\. QUESTA MODALITÀ È SOLO OSSERVAZIONE: NON INVIA TASTI, CLIC O MOVIMENTI DEL MOUSE\./);
  assert.match(workspace, /startAutoButton\.textContent=observer\?'AVVIA GAME TRACKER'/);
  assert.match(workspace, /GAME TRACKER ATTIVO · SOLA OSSERVAZIONE/);
});
