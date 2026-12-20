import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const start = html.indexOf('const gestureDistance=');
const end = html.indexOf('function setGestureStatus(', start);
assert.ok(start >= 0 && end > start, 'gesture classifier source exists');
const classifierSource = html.slice(start, end);
const classifyHandGesture = new Function(`${classifierSource}; return classifyHandGesture;`)();

function makeHand({ extended = [], thumb = 'folded', pinch = false } = {}) {
  const points = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.7, z: 0 }));
  points[0] = { x: 0.5, y: 0.8, z: 0 };
  points[5] = { x: 0.42, y: 0.55, z: 0 };
  points[9] = { x: 0.52, y: 0.52, z: 0 };
  points[13] = { x: 0.60, y: 0.55, z: 0 };
  points[17] = { x: 0.66, y: 0.58, z: 0 };
  const fingers = [
    { mcp: 5, pip: 6, tip: 8, x: 0.42 },
    { mcp: 9, pip: 10, tip: 12, x: 0.52 },
    { mcp: 13, pip: 14, tip: 16, x: 0.60 },
    { mcp: 17, pip: 18, tip: 20, x: 0.66 },
  ];
  for (let i = 0; i < fingers.length; i++) {
    const finger = fingers[i];
    const base = points[finger.mcp];
    points[finger.pip] = extended.includes(i)
      ? { x: finger.x, y: base.y - 0.16, z: 0 }
      : { x: finger.x, y: base.y - 0.025, z: 0 };
    points[finger.tip] = extended.includes(i)
      ? { x: finger.x, y: base.y - 0.36, z: 0 }
      : { x: finger.x + 0.025, y: base.y + 0.02, z: 0 };
  }
  points[2] = { x: 0.35, y: 0.48, z: 0 };
  points[3] = { x: 0.36, y: 0.55, z: 0 };
  if (thumb === 'away') points[4] = { x: 0.25, y: 0.60, z: 0 };
  else if (thumb === 'up') points[4] = { x: 0.25, y: 0.25, z: 0 };
  else if (thumb === 'down') points[4] = { x: 0.25, y: 0.94, z: 0 };
  else points[4] = { x: 0.39, y: 0.62, z: 0 };
  if (pinch) {
    points[4] = { x: 0.405, y: 0.21, z: 0 };
    points[8] = { x: 0.41, y: 0.215, z: 0 };
  }
  return points;
}

test('open palm is recognized', () => assert.equal(classifyHandGesture(makeHand({ extended: [0,1,2,3], thumb: 'away' })), 'openPalm'));
test('thumbs up is recognized', () => assert.equal(classifyHandGesture(makeHand({ thumb: 'up' })), 'thumbsUp'));
test('victory sign is recognized', () => assert.equal(classifyHandGesture(makeHand({ extended: [0,1] })), 'victory'));
test('thumb-index pinch is recognized when the remaining fingers are not all extended', () => assert.equal(classifyHandGesture(makeHand({ extended: [1,2], pinch: true })), 'pinch'));
test('OK sign is recognized with thumb and index touching and three fingers extended', () => assert.equal(classifyHandGesture(makeHand({ extended: [1,2,3], pinch: true })), 'okSign'));
test('index pointing is recognized', () => assert.equal(classifyHandGesture(makeHand({ extended: [0] })), 'point'));
test('closed fist is recognized', () => assert.equal(classifyHandGesture(makeHand()), 'fist'));

test('three extended fingers opens agent orchestrator', () => assert.equal(classifyHandGesture(makeHand({ extended: [0,1,2] })), 'threeFingers'));
test('four fingers with thumb folded opens vision', () => assert.equal(classifyHandGesture(makeHand({ extended: [0,1,2,3] })), 'fourFingers'));
test('shaka gesture is recognized', () => assert.equal(classifyHandGesture(makeHand({ extended: [3], thumb: 'away' })), 'shaka'));
test('rock horns gesture is recognized', () => assert.equal(classifyHandGesture(makeHand({ extended: [0,3] })), 'horns'));
test('thumbs down is recognized', () => assert.equal(classifyHandGesture(makeHand({ thumb: 'down' })), 'thumbsDown'));
test('ring finger only is recognized', () => assert.equal(classifyHandGesture(makeHand({ extended: [2] })), 'ringOnly'));
test('pinky only is recognized', () => assert.equal(classifyHandGesture(makeHand({ extended: [3] })), 'pinkyOnly'));
test('letter L is recognized', () => assert.equal(classifyHandGesture(makeHand({ extended: [0], thumb: 'away' })), 'letterL'));
