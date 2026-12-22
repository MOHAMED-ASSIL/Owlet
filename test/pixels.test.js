const test = require('node:test');
const assert = require('node:assert/strict');
const art = require('../src/ui/pixels');

const inside = (pixels, w, h) => pixels.every(([x, y, color]) => x >= 0 && y >= 0 && x < w && y < h && /^#[0-9a-f]{6}$/.test(color));

test('tray icons fit 16x16 and look different', () => {
  const icons = ['awake', 'break', 'asleep'].map(look => art.icon(look));
  for (const icon of icons) assert.ok(inside(icon, 16, 16));
  assert.equal(new Set(icons.map(i => JSON.stringify(i))).size, 3);
});

test('scene and taskbar Owlet stay inside their canvas in every mood', () => {
  for (const mood of ['asleep', 'focus', 'break', 'cheer']) {
    for (const holding of ['book', 'calculator', 'laptop', 'flask']) {
      for (let f = 0; f < 24; f++) {
        assert.ok(inside(art.scene({ mood, progress: f / 24, rounds: f, f, holding }), art.SCENE_W, art.SCENE_H));
        assert.ok(inside(art.perch({ mood, time: '10:00:00', rounds: f, f, holding, shelf: f % 2 === 0 }), art.PERCH_W, art.PERCH_H));
      }
    }
  }
});

test('the subject decides what Owlet holds', () => {
  const cases = { Math: 'calculator', 'PYTHON basics': 'laptop', Biology: 'flask', History: 'book', '': 'book' };
  for (const [subject, prop] of Object.entries(cases)) assert.equal(art.propFor(subject), prop);
});

test('the taskbar owl uses whole screen pixels, and its shape fits its window, at every scaling', () => {
  for (const scale of [1, 1.25, 1.5, 1.75, 2, 2.5, 3]) {
    const cell = art.perchCell(scale);
    assert.ok(Math.abs(cell * scale - Math.round(cell * scale)) < 1e-9);
    for (const tools of [true, false]) {
      for (const r of art.perchShape({ rounds: 8, tools, shelf: true }, cell)) {
        assert.ok(r.x >= 0 && r.y >= 0 && r.width > 0 && r.height > 0);
        assert.ok(r.x + r.width <= art.PERCH_W * cell + 2 && r.y + r.height <= art.PERCH_H * cell + 5);
      }
    }
  }
});

test('nothing is drawn outside the shape of the window', () => {
  for (const mood of ['asleep', 'focus', 'break', 'cheer']) {
    for (const rounds of [0, 1, 3, 4, 5, 8]) {
      for (let f = 0; f < 4; f++) {
        const shelf = f % 2 === 0;
        const shape = art.perchShape({ rounds, tools: false, shelf }, 1);
        for (const [x, y] of art.perch({ mood, time: '1:12:45', rounds, f, holding: 'book', shelf })) {
          assert.ok(shape.some(r => x >= r.x && x < r.x + r.width && y >= r.y && y < r.y + r.height), `${mood} ${rounds}: ${x},${y}`);
        }
      }
    }
  }
});
