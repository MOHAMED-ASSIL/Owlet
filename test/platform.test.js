const test = require('node:test');
const assert = require('node:assert/strict');
const { panelPosition, perchPosition, iconBitmap } = require('../src/platform');

const size = { width: 290, height: 230 };
const icon = (x, y) => ({ x, y, width: 24, height: 40 });

const full = { x: 0, y: 0, width: 1920, height: 1080 };

test('panel opens beside the tray for every taskbar position', () => {
  const at = (workArea, tray) => panelPosition({ bounds: full, workArea }, tray, size);
  assert.deepEqual(at({ x: 0, y: 0, width: 1920, height: 1032 }, icon(1700, 1036)), { x: 1620, y: 792 }); // bottom
  assert.deepEqual(at({ x: 0, y: 48, width: 1920, height: 1032 }, icon(1700, 4)), { x: 1620, y: 58 }); // top
  assert.deepEqual(at({ x: 62, y: 0, width: 1858, height: 1080 }, icon(20, 900)), { x: 72, y: 840 }); // left
});

test('panel leaves room for a taskbar that hides itself', () => {
  assert.deepEqual(panelPosition({ bounds: full, workArea: full }, icon(1700, 1036), size), { x: 1620, y: 792 });
});

test('panel stays on a second screen with negative coordinates', () => {
  const display = { bounds: { x: -1280, y: 0, width: 1280, height: 1024 }, workArea: { x: -1280, y: 0, width: 1280, height: 984 } };
  assert.deepEqual(panelPosition(display, icon(-100, 990), size), { x: -300, y: 744 });
});

test('panel never starts above a very small screen', () => {
  const display = { bounds: { x: 0, y: 0, width: 853, height: 480 }, workArea: { x: 0, y: 0, width: 853, height: 432 } };
  assert.equal(panelPosition(display, icon(800, 440), { width: 288, height: 460 }).y, 0);
});

test('the branch touches the right edge, below the window buttons, for every taskbar position', () => {
  const at = workArea => perchPosition({ workArea }, { width: 204, height: 144 });
  assert.deepEqual(at({ x: 0, y: 0, width: 1920, height: 1032 }), { x: 1716, y: 88 }); // bottom
  assert.deepEqual(at({ x: 0, y: 48, width: 1920, height: 1032 }), { x: 1716, y: 136 }); // top
  assert.deepEqual(at({ x: 0, y: 0, width: 1858, height: 1080 }), { x: 1654, y: 88 }); // right
});

test('icon bitmap is sharp at 16 px and doubled at 32 px', () => {
  const pixels = [[1, 0, '#112233']];
  const at = (buffer, width, x, y) => [...buffer.subarray((y * width + x) * 4, (y * width + x) * 4 + 4)];
  const small = iconBitmap(pixels, 16);
  assert.equal(small.length, 16 * 16 * 4);
  assert.deepEqual(at(small, 16, 1, 0), [0x33, 0x22, 0x11, 255]);
  assert.deepEqual(at(small, 16, 0, 0), [0, 0, 0, 0]);
  const large = iconBitmap(pixels, 32);
  for (const [x, y] of [[2, 0], [3, 0], [2, 1], [3, 1]]) assert.deepEqual(at(large, 32, x, y), [0x33, 0x22, 0x11, 255]);
  assert.deepEqual(at(large, 32, 4, 0), [0, 0, 0, 0]);
});

test('icon bitmap works at in-between scaling', () => {
  for (const px of [20, 24, 28]) {
    const full = Array.from({ length: 256 }, (_, i) => [i % 16, i >> 4, '#ffffff']);
    assert.ok(iconBitmap(full, px).every(v => v === 255));
  }
});
