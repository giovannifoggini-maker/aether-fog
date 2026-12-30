import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const index = read('index.html');
const workspace = read('prime-workspace.js');
const agent = read('desktop_agent.py');
const manifest = read('functions/api/owner/manifest.js');
const pkg = JSON.parse(read('package.json'));
const pwa = JSON.parse(read('manifest.webmanifest'));

test('release identifies the task-scoped Autopilot and its Windows companion', () => {
  assert.equal(pkg.version, '5.31.4');
  assert.equal(pwa.version, '5.31.4');
  assert.equal(/BUILD = "([^"]+)"/.exec(agent)?.[1], '1.5.1');
  assert.match(index, /FOG COMPUTER PILOT/);
  assert.match(workspace, /AUTOPILOT/);
});

test('browser bridge exposes task start, repeated actions and emergency stop', () => {
  assert.match(index, /computerAutopilotStart\(options=\{\}\).*taskConsent:true/s);
  assert.match(index, /computerAutopilotStop\(\).*\/computer\/autopilot/s);
  assert.match(index, /computerAutopilotAction\(action,details=\{\}\).*\/computer\/auto-action/s);
  assert.match(index, /function desktopOwnerSessionToken\(\)/);
  assert.match(index, /body\.ownerSessionToken=ownerSessionToken/);
});

test('Autopilot requires one initial mission consent and is time-bounded to 60 minutes', () => {
  assert.match(workspace, /AUTORIZZAZIONE UNICA DELLA MISSIONE/);
  assert.match(workspace, /if\(!sessionConsent\.checked\)throw new Error/);
  assert.match(workspace, /durationSeconds=Math\.min\(3600/);
  assert.match(workspace, /while\(autopilotActive&&!stopRequested&&Date\.now\(\)<autopilotDeadline/);
  assert.match(agent, /COMPUTER_AUTOPILOT_MAX_SECONDS = 60 \* 60/);
  assert.match(agent, /duration > COMPUTER_AUTOPILOT_MAX_SECONDS/);
});

test('autonomous loop executes low-risk steps without a confirmation dialog per click', () => {
  const loop = workspace.match(/async function runAutopilot\(\)\{[\s\S]*?\n    \}\n    async function startAutopilot/)?.[0] || '';
  assert.match(loop, /risk!=='low'\|\|parsed\.requiresConfirmation!==false/);
  assert.match(loop, /computerAutopilotAction\(actionType,details\)/);
  assert.doesNotMatch(loop, /confirm\(/);
  assert.match(workspace, /senza chiedere conferma per ogni clic/);
});

test('STOP voice command accepts a short follow-up phrase and invokes the companion stop', () => {
  assert.match(index, /fermati\|ferma\|basta\|stop/);
  assert.match(index, /window\.JarvisComputerPilot\?\.stop/);
  assert.match(index, /computerAutopilotStop\(\)/);
  assert.match(workspace, /STOP GLOBALE WINDOWS: CTRL \+ ALT \+ F12/);
  assert.match(agent, /RegisterHotKey/);
});

test('the mission server verifies OWNER before opening the selected application', () => {
  assert.match(agent, /if not self\._computer_owner_verified\(data\):[\s\S]*result = _computer_autopilot_start\(data\)/);
  assert.match(agent, /if target_app not in \{"desktop", "active_game"\}:[\s\S]*app_message = _open_app\(target_app\)/);
  const start = workspace.match(/async function startAutopilot\(\)\{[\s\S]*?\n    \}\n    window\.JarvisComputerPilot/)?.[0] || '';
  assert.ok(start.includes('computerAutopilotStart'));
  assert.doesNotMatch(start, /desktopAgentAction/);
  assert.match(start, /computerAutopilotStop\(\)/);
});

test('Minecraft mode restricts inputs to short game keys and the foreground game window', () => {
  assert.match(agent, /if "minecraft" not in title\.lower\(\)/);
  assert.match(agent, /duration < 40 or duration > 1500/);
  assert.match(agent, /key not in key_map/);
  assert.match(agent, /COMPUTER_AUTOPILOT_STOP\.is_set\(\)/);
  assert.match(agent, /for key in reversed\(keys\[:down\]\)/);
  assert.match(index, /MODALITÀ GAME AUTOPILOT: controlla soltanto Minecraft in single-player/);
});

test('desktop mode remains restricted and excludes shell, purchases, messaging and destructive actions', () => {
  assert.match(agent, /action not in \{"click", "type_text", "scroll", "press_key"\}/);
  assert.match(agent, /password\|passphrase\|api\[_ -\]\?key/);
  assert.match(index, /Non inviare mai Enter o Backspace automaticamente/);
  assert.match(workspace, /Non esegue shell, PowerShell, script arbitrari, installazioni, acquisti/);
  assert.doesNotMatch(agent, /shell\s*=\s*True|os\.system\(|subprocess\.run\(.*shell=True/s);
});

test('OWNER is checked by the server while Greg cannot use Computer Pilot', () => {
  assert.match(agent, /owner\.get\("role"\) == "owner"/);
  assert.match(agent, /Greg e gli account standard non possono controllare il PC/);
  assert.match(manifest, /FOG COMPUTER PILOT/);
  assert.match(workspace, /state\.accountRole!=='owner'/);
});

test('voice dispatcher routes Minecraft mission requests and duration parsing', () => {
  assert.match(workspace, /gioca\(\?:\\s\+a\)\?\\s\+minecraft/);
  assert.match(workspace, /computerMissionDuration\(value,600\)/);
  assert.match(workspace, /pendingComputerMode='game'/);
  assert.match(workspace, /pendingComputerTargetApp='minecraft'/);
  assert.match(workspace, /fog-desktop-pilot/);
});

test('emergency hotkey availability is reported rather than assumed', () => {
  assert.match(agent, /COMPUTER_EMERGENCY_HOTKEY_AVAILABLE = False/);
  assert.match(agent, /ready\.wait\(2\.0\)/);
  assert.match(agent, /"emergencyHotkeyAvailable": bool\(COMPUTER_EMERGENCY_HOTKEY_AVAILABLE\)/);
});
