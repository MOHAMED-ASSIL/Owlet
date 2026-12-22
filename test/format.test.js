const test = require('node:test');
const assert = require('node:assert/strict');
const { clock, duration, label, mainAction, mood } = require('../src/ui/format');

test('times are easy to read', () => {
  assert.deepEqual([0, 59, 600, 3600, 36061].map(clock), ['00:00', '00:59', '10:00', '1:00:00', '10:01:01']);
  assert.deepEqual([1500, 60000, 3600000, 5400000].map(duration), ['1 s', '1 min', '1 h 0 min', '1 h 30 min']);
});

test('every phase has a label', () => {
  assert.deepEqual(['idle', 'focus', 'break', 'waiting'].map(phase => label({ phase })), ['ready', 'studying', 'break time', 'next round?']);
  assert.equal(label({ phase: 'focus', paused: true }), 'paused');
});

test('the main button and the mood follow the state', () => {
  const cases = [
    [{ phase: 'idle' }, 'start', 'asleep'],
    [{ phase: 'focus' }, 'pause', 'focus'],
    [{ phase: 'focus', paused: true }, 'resume', 'asleep'],
    [{ phase: 'break' }, 'skipBreak', 'break'],
    [{ phase: 'waiting' }, 'start', 'asleep'],
  ];
  for (const [state, action, expected] of cases) {
    assert.equal(mainAction(state)[0], action);
    assert.equal(mood(state), expected);
  }
  assert.equal(mood({ phase: 'focus' }, 3), 'cheer');
});
