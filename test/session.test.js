const test = require('node:test');
const assert = require('node:assert/strict');
const { createSession } = require('../src/session');

const MIN = 60 * 1000;

// A session with a simulated clock that ticks four times per second, like the app.
function setup() {
  const session = createSession();
  let now = 5000;
  session.tick(now);
  return {
    act: (name, value) => session.act(name, now, value),
    pass(ms) {
      const events = [];
      for (const end = now + ms; now < end;) {
        now = Math.min(end, now + 250);
        events.push(...session.tick(now));
      }
      return events;
    },
    jump(ms) { now += ms; return session.tick(now); },
    wait(ms) { now += ms; }, // time passes, but the app has not noticed yet
    get state() { return session.state(); },
  };
}

test('starts empty', () => {
  const { phase, seconds, rounds, totalMs, sessions } = setup().state;
  assert.deepEqual({ phase, seconds, rounds, totalMs, sessions }, { phase: 'idle', seconds: 0, rounds: 0, totalMs: 0, sessions: [] });
});

test('stopwatch counts focus and ignores pauses', () => {
  const s = setup();
  s.act('start'); s.pass(10 * MIN);
  s.act('pause'); assert.equal(s.state.paused, true);
  s.pass(60 * MIN); assert.equal(s.state.seconds, 600);
  s.act('resume'); s.pass(5 * MIN);
  assert.equal(s.state.seconds, 900);
});

test('pausing or resuming twice changes nothing', () => {
  const s = setup();
  s.act('start'); s.pass(MIN); s.act('pause'); s.pass(MIN); s.act('pause'); s.act('resume'); s.pass(MIN); s.act('resume');
  assert.equal(s.state.seconds, 120);
});

test('stopwatch announces each round once', () => {
  const s = setup();
  s.act('start');
  assert.deepEqual(s.pass(24 * MIN), []);
  assert.deepEqual(s.pass(2 * MIN), ['round']);
  assert.deepEqual(s.pass(50 * MIN), ['round', 'round']);
  assert.equal(s.state.rounds, 3);
});

test('stop records the session and clears the clock', () => {
  const s = setup();
  s.act('setSubject', '  Math '); s.act('start'); s.pass(12 * MIN); s.act('stop');
  s.act('setSubject', ''); s.act('start'); s.pass(3 * MIN); s.act('stop');
  assert.deepEqual(s.state.sessions, [{ subject: 'Math', focusMs: 12 * MIN }, { subject: 'Study', focusMs: 3 * MIN }]);
  assert.equal(s.state.totalMs, 15 * MIN);
  assert.equal(s.state.seconds, 0);
});

test('stopping while paused keeps the focus time, and very short sessions are ignored', () => {
  const s = setup();
  s.act('start'); s.pass(500); s.act('stop'); assert.equal(s.state.sessions.length, 0);
  s.act('start'); s.pass(MIN); s.act('pause'); s.pass(MIN); s.act('stop');
  assert.equal(s.state.sessions[0].focusMs, MIN);
});

test('every session starts with an empty bar, so partial rounds do not add up', () => {
  const s = setup();
  s.act('start'); s.pass(15 * MIN); s.act('stop');
  assert.equal(s.state.progress, 0);
  s.act('setMode', 'pomodoro'); s.act('start');
  assert.deepEqual(s.pass(24 * MIN), []);
  assert.equal(s.state.rounds, 0);
  assert.deepEqual(s.pass(MIN), ['focus-end']);
  assert.equal(s.state.rounds, 1);
});

test('pomodoro goes from focus to break to waiting', () => {
  const s = setup();
  s.act('setMode', 'pomodoro'); assert.equal(s.state.seconds, 1500);
  s.act('start');
  assert.deepEqual(s.pass(25 * MIN), ['focus-end']);
  assert.equal(s.state.phase, 'break'); assert.equal(s.state.seconds, 300);
  assert.deepEqual(s.pass(5 * MIN), ['break-end']);
  assert.deepEqual(s.pass(60 * MIN), []);
  assert.equal(s.state.phase, 'waiting'); assert.equal(s.state.seconds, 1500); assert.equal(s.state.totalMs, 25 * MIN);
  s.act('start'); s.pass(10 * MIN); s.act('stop');
  assert.deepEqual(s.state.sessions, [{ subject: 'Study', focusMs: 35 * MIN }]);
});

test('a break can be skipped, but not paused', () => {
  const s = setup();
  s.act('setMode', 'pomodoro'); s.act('start'); s.pass(26 * MIN);
  s.act('pause'); assert.equal(s.state.paused, false);
  s.act('skipBreak'); assert.equal(s.state.phase, 'waiting');
});

test('a late tick still ends the focus period at exactly 25 minutes', () => {
  const s = setup();
  s.act('setMode', 'pomodoro'); s.act('start'); s.pass(25 * MIN - 1000);
  s.jump(11 * 1000);
  assert.equal(s.state.totalMs, 25 * MIN);
  assert.equal(s.state.seconds, 290);
});

test('the mode is locked during a session, and unknown values are ignored', () => {
  const s = setup();
  s.act('setMode', 'nonsense'); assert.equal(s.state.mode, 'stopwatch');
  s.act('start'); s.act('setMode', 'pomodoro'); assert.equal(s.state.mode, 'stopwatch');
  s.act('toString'); s.act('constructor'); assert.equal(s.state.phase, 'focus');
});

test('sleep during focus pauses, with or without a warning from Windows', () => {
  for (const warned of [true, false]) {
    const s = setup();
    s.act('start'); s.pass(10 * MIN);
    if (warned) s.act('sleep');
    s.jump(8 * 60 * MIN);
    assert.equal(s.state.seconds, 600); assert.equal(s.state.paused, true);
    s.act('resume'); s.pass(MIN); assert.equal(s.state.seconds, 660);
  }
});

test('sleep during a break ends the break', () => {
  const s = setup();
  s.act('setMode', 'pomodoro'); s.act('start'); s.pass(27 * MIN);
  assert.deepEqual(s.jump(60 * MIN), []);
  assert.equal(s.state.phase, 'waiting'); assert.equal(s.state.totalMs, 25 * MIN);
});

test('after waking up, sleep never shows, not even before the first tick', () => {
  for (const mode of ['stopwatch', 'pomodoro']) {
    for (const minutes of [10, 27]) { // 27: in a Pomodoro, this is the break
      const s = setup();
      s.act('setMode', mode); s.act('start'); s.pass(minutes * MIN);
      const before = s.state;
      s.wait(8 * 60 * MIN);
      assert.deepEqual(s.state, before);
    }
  }
});

test('sleep while already paused changes nothing', () => {
  const s = setup();
  s.act('start'); s.pass(MIN); s.act('pause'); s.act('sleep'); s.jump(60 * MIN);
  assert.equal(s.state.seconds, 60); assert.equal(s.state.paused, true);
});

test('a long idle time before starting is not mistaken for sleep', () => {
  const s = setup();
  s.jump(60 * MIN); s.act('start'); s.pass(MIN);
  assert.equal(s.state.seconds, 60);
});

test('long subjects are cut to 40 characters', () => {
  const s = setup();
  s.act('setSubject', 'x'.repeat(100)); assert.equal(s.state.subject.length, 40);
});
