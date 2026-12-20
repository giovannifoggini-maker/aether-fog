import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const classifyStart = html.indexOf('const gestureDistance=');
const classifyEnd = html.indexOf('function setGestureStatus(', classifyStart);
const swipeStart = html.indexOf('function detectOpenPalmSwipe(', classifyEnd);
const swipeEnd = html.indexOf('function updateAirPointer(', swipeStart);
assert.ok(classifyStart >= 0 && classifyEnd > classifyStart && swipeStart > classifyEnd && swipeEnd > swipeStart);
const source = `${html.slice(classifyStart, classifyEnd)}\nlet gestureSwipeSamples = [];\n${html.slice(swipeStart, swipeEnd)}\nreturn { classifyHandGesture, detectOpenPalmSwipe };`;
const { classifyHandGesture, detectOpenPalmSwipe } = new Function(source)();

function makeOpenPalm(x) {
  const points = Array.from({ length: 21 }, () => ({ x: 0.5 + x, y: 0.7, z: 0 }));
  points[0] = { x: 0.5 + x, y: 0.8, z: 0 };
  const fingers = [
    { mcp: 5, pip: 6, tip: 8, x: 0.42 },
    { mcp: 9, pip: 10, tip: 12, x: 0.52 },
    { mcp: 13, pip: 14, tip: 16, x: 0.60 },
    { mcp: 17, pip: 18, tip: 20, x: 0.66 },
  ];
  for (const finger of fingers) {
    points[finger.mcp] = { x: finger.x + x, y: 0.55, z: 0 };
    points[finger.pip] = { x: finger.x + x, y: 0.39, z: 0 };
    points[finger.tip] = { x: finger.x + x, y: 0.19, z: 0 };
  }
  points[17] = { x: 0.66 + x, y: 0.58, z: 0 };
  points[4] = { x: 0.25 + x, y: 0.60, z: 0 };
  points[2] = { x: 0.35 + x, y: 0.48, z: 0 };
  return points;
}

test('open-palm swipe left advances to next PRIME module', () => {
  const samples = [-0.0, -0.10, -0.20, -0.31];
  let result = '';
  samples.forEach((offset, index) => {
    result = detectOpenPalmSwipe(makeOpenPalm(offset), 100 + index * 75) || result;
  });
  assert.equal(result, 'next');
});

test('open-palm swipe right goes to previous PRIME module', () => {
  const samples = [0.0, 0.10, 0.20, 0.31];
  let result = '';
  samples.forEach((offset, index) => {
    result = detectOpenPalmSwipe(makeOpenPalm(offset), 100 + index * 75) || result;
  });
  assert.equal(result, 'previous');
});

test('closed hand movement is not treated as a page swipe', () => {
  const closed = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.7, z: 0 }));
  closed[0] = { x: 0.5, y: 0.8, z: 0 };
  for (let i = 0; i < 4; i++) assert.equal(detectOpenPalmSwipe(closed, 100 + i * 75), '');
  assert.equal(classifyHandGesture(closed), 'fist');
});
