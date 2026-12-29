const test = require('node:test');
const assert = require('node:assert/strict');
const art = require('../src/ui/pixels');

const inside = (pixels, w, h) => pixels.every(([x, y, color]) => x >= 0 && y >= 0 && x < w && y < h && /^#[0-9a-f]{6}$/.test(color));

test('tray icons fit 16x16 and look different', () => {
  const icons = ['awake', 'break', 'asleep'].map(look => art.icon(look));
  for (const icon of icons) assert.ok(inside(icon, 16, 16));
  assert.equal(new Set(icons.map(i => JSON.stringify(i))).size, 3);
});

test('the scene stays inside its canvas in every mood', () => {
  for (const mood of ['asleep', 'focus', 'break', 'cheer']) {
    for (const holding of ['book', 'calculator', 'laptop', 'flask']) {
      for (let f = 0; f < 24; f++) {
        assert.ok(inside(art.scene({ mood, progress: f / 24, rounds: f, f, holding }), art.SCENE_W, art.SCENE_H));
      }
    }
  }
});

test('the subject decides what Owlet holds', () => {
  const cases = { Math: 'calculator', 'PYTHON basics': 'laptop', Biology: 'flask', History: 'book', '': 'book',
    'Chem 101': 'flask', Biochemistry: 'flask', Astrophysics: 'flask', 'Computer science': 'laptop', 'Web design': 'laptop', Precalculus: 'calculator',
    'Aftermath of WW2': 'book', 'Physical education': 'book', 'Encoding memory': 'book' };
  for (const [subject, prop] of Object.entries(cases)) assert.equal(art.propFor(subject), prop);
});
