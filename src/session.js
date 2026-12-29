// All timer rules. No Electron and no real clock: every call receives the current time in milliseconds.
const ROUND = 25 * 60 * 1000;
const BREAK = 5 * 60 * 1000;
const SHORTEST = 1000; // shorter sessions are not recorded
const GAP = 30 * 1000; // no tick for this long means the computer was asleep

function createSession() {
  let mode = 'stopwatch'; // or 'pomodoro'
  let phase = 'idle'; // 'idle' | 'focus' | 'break' | 'waiting'
  let subject = '';
  let since = null; // when the running phase started or resumed; null while nothing runs
  let before = 0; // time in this phase before the last pause
  let earlier = 0; // focus time from earlier Pomodoros of this session
  let lastTick = 0;
  const sessions = [];

  const inPhase = now => before + (since === null ? 0 : now - since);
  const focusMs = now => earlier + (phase === 'focus' ? inPhase(now) : 0);
  const roundsIn = ms => Math.floor(ms / ROUND);

  function enter(next, startedAt = null) {
    phase = next;
    before = 0;
    since = startedAt;
  }

  function sleepFrom(moment) {
    if (since === null) return;
    if (phase === 'break') enter('waiting');
    else { before = inPhase(moment); since = null; }
  }

  // Applies everything that happened up to now. Returns the events to notify about.
  function tick(now) {
    const events = [];
    if (since !== null && now - lastTick > GAP) sleepFrom(lastTick);
    const roundsBefore = roundsIn(focusMs(lastTick));
    if (mode === 'pomodoro' && phase === 'focus' && inPhase(now) >= ROUND) {
      const endedAt = now - (inPhase(now) - ROUND); // exact, even if this tick is late
      earlier += ROUND;
      enter('break', endedAt);
      events.push('focus-end');
    } else if (mode === 'stopwatch' && phase === 'focus' && roundsIn(focusMs(now)) > roundsBefore) {
      events.push('round');
    }
    if (phase === 'break' && inPhase(now) >= BREAK) {
      enter('waiting');
      events.push('break-end');
    }
    lastTick = now;
    return events;
  }

  // Each action does nothing when it makes no sense in the current phase.
  const actions = {
    start(now) { if (phase === 'idle' || phase === 'waiting') enter('focus', now); },
    pause(now) { if (phase === 'focus' && since !== null) { before = inPhase(now); since = null; } },
    resume(now) { if (phase === 'focus' && since === null) since = now; },
    skipBreak() { if (phase === 'break') enter('waiting'); },
    stop(now) {
      if (phase === 'idle') return;
      const ms = focusMs(now);
      if (ms >= SHORTEST) sessions.push({ subject: subject.trim() || 'Study', focusMs: ms });
      earlier = 0;
      enter('idle');
    },
    sleep(now) { sleepFrom(now); },
    setMode(now, value) { if (phase === 'idle' && (value === 'stopwatch' || value === 'pomodoro')) mode = value; },
    setSubject(now, value) { subject = String(value).slice(0, 40); },
  };

  // Returns the events that happened just before the action.
  function act(name, now, value) {
    if (!Object.hasOwn(actions, name)) return [];
    const events = tick(now);
    actions[name](now, value);
    return events;
  }

  // The state at the last tick or action. Time that was not checked yet may turn out to be sleep, so it never shows.
  function state() {
    const focus = focusMs(lastTick);
    const left = (phase === 'break' ? BREAK : ROUND) - (phase === 'waiting' ? 0 : inPhase(lastTick));
    const countsDown = phase === 'break' || mode === 'pomodoro';
    return {
      mode,
      phase,
      paused: phase === 'focus' && since === null,
      subject,
      seconds: countsDown ? Math.ceil(left / 1000) : Math.floor(focus / 1000),
      progress: phase === 'break' ? left / BREAK : (focus % ROUND) / ROUND,
      rounds: roundsIn(focus) + sessions.reduce((sum, s) => sum + roundsIn(s.focusMs), 0),
      totalMs: focus + sessions.reduce((sum, s) => sum + s.focusMs, 0),
      sessions: sessions.map(s => ({ ...s })),
    };
  }

  return { tick, act, state };
}

module.exports = { createSession, ROUND, BREAK };
