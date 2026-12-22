const test = require('node:test');
const assert = require('node:assert/strict');
const { clock, duration, hint, label, mainAction, mood, notice } = require('../src/ui/format');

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
  assert.equal(mood({ phase: 'focus', cheering: true }), 'cheer');
});

test('the hint fits the moment and the panel', () => {
  const at = more => hint({ phase: 'focus', paused: false, progress: 0, rounds: 0, sessions: [], ...more });
  assert.equal(at({}), '25 min to the next book');
  assert.equal(at({ progress: 0.5 }), '13 min to the next book');
  assert.equal(at({ progress: 0.999 }), 'almost there: 1 min to the next book');
  const all = [at({}), at({ progress: 0.9 }), at({ paused: true }), at({ cheering: true, rounds: 1 }), at({ phase: 'idle' }), at({ phase: 'idle', sessions: [{}] }), at({ phase: 'break' }), at({ phase: 'waiting' })];
  assert.equal(new Set(all).size, all.length);
  for (const text of all) assert.ok(text.length <= 36, text);
});

test('notifications say what happened', () => {
  assert.deepEqual(notice('round', { rounds: 3 }), { title: 'Round 3 done!', body: 'You now have 3 books. Keep going, or take a short break.' });
  assert.match(notice('focus-end', { rounds: 1 }).body, /first book.*5 minutes/);
  assert.equal(notice('break-end', { rounds: 1 }).title, 'Break is over');
});
