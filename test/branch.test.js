const test = require('node:test');
const assert = require('node:assert/strict');
const branch = require('../src/ui/branch');
const art = require('../src/ui/pixels');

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

test('while paused, every round is still there: on the branch or with the squirrel', () => {
  const spine = /^#(ff6b6b|ffc53d|22b8a6|4aa8ff|ff9e4f)$/;
  for (let rounds = 0; rounds <= 8; rounds++) {
    const standing = f => { // the lowest row of the books, where nothing else is drawn in their colors
      const p = picture(draw({ mood: 'asleep', rounds, f }));
      return Array.from({ length: 8 }, (_, i) => p.get((3 + i * 4) + ',21')).filter(color => spine.test(color)).length;
    };
    assert.equal(standing(0), rounds);
    assert.equal(standing(branch.LOOP - 1), rounds); // brought back in the end
    assert.equal(standing(34), Math.max(0, rounds - 1)); // the squirrel is carrying one
  }
});

test('the story of a pause repeats without a jump', () => {
  for (const time of ['24:31', '10:00:00']) assert.ok(draw({ mood: 'asleep', time, rounds: 3, f: branch.LOOP * 4 }).length);
  const still = f => JSON.stringify([...picture(draw({ mood: 'asleep', rounds: 3, f }))]);
  assert.equal(still(branch.LOOP * 8), still(0));
});

test('without books the squirrel leaves disappointed and the owl sleeps on', () => {
  const colors = (rounds, f, left, right, top, bottom) => new Set([...picture(draw({ mood: 'asleep', rounds, f }))]
    .filter(([place]) => { const [x, y] = place.split(',').map(Number); return x >= left && x <= right && y >= top && y <= bottom; }).map(([, color]) => color));
  const eyes = (rounds, f) => colors(rounds, f, 38, 52, 30, 33).has('#fff1d6');
  assert.ok(eyes(1, 36)); // with a book, the owl wakes up
  for (let f = 0; f < branch.LOOP; f++) {
    assert.ok(!eyes(0, f));
    assert.ok(!colors(0, f, 0, 67, 5, 9).has('#ff6b6b')); // never caught
  }
  assert.ok(colors(0, 30, 0, 30, 5, 9).has('#ffc53d')); // the question mark
});

test('a new book drops in and lands with the others', () => {
  const top = f => Math.min(...draw({ mood: 'cheer', rounds: 1, f }).filter(([x, , color]) => x >= 2 && x <= 4 && color === '#ffffff').map(([, y]) => y));
  assert.ok(top(1) < top(3));
  assert.equal(top(9), top(5));
});

test('the squirrel comes back in disguise', () => {
  const blue = f => draw({ mood: 'asleep', rounds: 1, f }).some(([, , color]) => color === '#4aa8ff');
  assert.ok(!blue(22));
  assert.ok(blue(branch.LOOP + 22));
});

test('the branch and the panel tell the same story', () => {
  const both = options => [draw(options), art.scene({ mood: 'focus', progress: 0.5, rounds: 0, f: 0, holding: 'book', ...options })].map(p => new Set(picture(p).values()));
  const crown = '#e09a1b', cap = '#3d5196', cloth = '#ffd98a', fur = '#d9713f', butterfly = '#ff9e4f';
  const same = (options, color, expected) => assert.deepEqual(both(options).map(colors => colors.has(color)), [expected, expected], JSON.stringify(options) + color);
  for (const mood of ['cheer', 'break']) { // the hat stays on through the break
    same({ mood, rounds: 3, f: 8 }, cap, true);
    same({ mood, rounds: 4, f: 8 }, crown, true);
    same({ mood, rounds: 4, f: 8 }, cap, false);
  }
  same({ mood: 'cheer', rounds: 1, f: 8 }, fur, true); // the squirrel cheers too
  same({ mood: 'break', rounds: 1, f: 8 }, butterfly, true);
  same({ mood: 'asleep', rounds: 1, f: 0 }, cloth, true);
  for (let f = 0; f < branch.LOOP; f++) if (f < 5 || (f > 22 && f < 45) || f >= 60) same({ mood: 'asleep', rounds: 1, f }, fur, f > 22 && f < 45);
  same({ mood: 'focus', rounds: 4, f: 8 }, crown, false);
});
