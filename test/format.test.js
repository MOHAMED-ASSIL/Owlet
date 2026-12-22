const test = require('node:test');
const assert = require('node:assert/strict');
const { clock, duration, label } = require('../src/ui/format');

test('times are easy to read', () => {
  assert.deepEqual([0, 59, 600, 3600, 36061].map(clock), ['00:00', '00:59', '10:00', '1:00:00', '10:01:01']);
  assert.deepEqual([1500, 60000, 3600000, 5400000].map(duration), ['1 s', '1 min', '1 h 0 min', '1 h 30 min']);
});

test('every phase has a label', () => {
  assert.deepEqual(['idle', 'focus', 'break', 'waiting'].map(phase => label({ phase })), ['ready', 'studying', 'break time', 'next round?']);
  assert.equal(label({ phase: 'focus', paused: true }), 'paused');
});
