const test = require('node:test');
const assert = require('node:assert/strict');
const perchArt = require('../src/ui/perch-art');

test('the shape stays inside the window and grows with books and buttons', () => {
  for (const rounds of [0, 1, 8, 50]) {
    for (const tools of [true, false]) {
      for (const r of perchArt.shape(rounds, tools)) {
        assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.width <= perchArt.W && r.y + r.height <= perchArt.H);
      }
    }
  }
  assert.equal(perchArt.shape(0, false).length, 4);
  assert.equal(perchArt.shape(1, true).length, 6);
});

test('the pile shows one book per round, up to eight', () => {
  const count = rounds => (perchArt.books(rounds).match(/class="volume"/g) || []).length;
  assert.deepEqual([0, 1, 5, 8, 20].map(count), [0, 1, 5, 8, 8]);
});

test('every gradient and filter that is used exists', () => {
  const all = perchArt.scenery() + perchArt.owl() + perchArt.books(8);
  for (const [, id] of all.matchAll(/url\(#(\w+)\)/g)) assert.ok(all.includes(`id="${id}"`), id);
  assert.ok(!/NaN|undefined/.test(all));
});
