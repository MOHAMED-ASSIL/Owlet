const test = require('node:test');
const assert = require('node:assert/strict');
const branch = require('../src/ui/branch');

const MOODS = ['asleep', 'focus', 'break', 'cheer'];
const draw = options => branch.draw({ mood: 'focus', time: '24:31', rounds: 0, f: 0, holding: 'book', ...options });
const picture = pixels => new Map(pixels.map(([x, y, color]) => [x + ',' + y, color])); // what is visible in the end

test('the branch stays inside its canvas in every mood', () => {
  for (const mood of MOODS) {
    for (const time of ['00:00', '1:12:45', '10:00:00']) {
      for (let f = 0; f < 24; f++) {
        for (const [x, y, color] of draw({ mood, time, rounds: f, f })) {
          assert.ok(x >= 0 && y >= 0 && x < branch.W && y < branch.H && /^#[0-9a-f]{6}$/.test(color));
        }
      }
    }
  }
});

test('the wood reaches the right edge, where it meets the edge of the screen', () => {
  assert.ok(draw({}).some(([x]) => x === branch.W - 1));
});

test('each mood looks different', () => {
  assert.equal(new Set(MOODS.map(mood => JSON.stringify(draw({ mood })))).size, MOODS.length);
});

test('each round adds one book, up to 8', () => {
  const pictures = Array.from({ length: 11 }, (_, rounds) => JSON.stringify(draw({ rounds })));
  assert.equal(new Set(pictures.slice(0, 9)).size, 9);
  assert.equal(pictures[9], pictures[8]);
  assert.equal(pictures[10], pictures[8]);
});

test('books never cover the owl', () => {
  const none = picture(draw({ rounds: 0 })), full = picture(draw({ rounds: 8 }));
  for (const [place, color] of none) if (+place.split(',')[0] >= 35) assert.equal(full.get(place), color);
});

test('one drawn pixel is always a whole number of screen pixels', () => {
  for (const scale of [1, 1.25, 1.5, 1.75, 2, 2.5, 3]) {
    const pixels = branch.cell(scale) * scale;
    assert.ok(Math.abs(pixels - Math.round(pixels)) < 1e-9);
  }
});
