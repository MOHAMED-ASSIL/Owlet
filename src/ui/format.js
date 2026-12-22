// How a state is put into words and moods, shared by the tray, the panel and the small owl.
(function (root) {
  const pad = n => String(n).padStart(2, '0');

  function clock(seconds) {
    const hours = Math.floor(seconds / 3600);
    return (hours ? hours + ':' : '') + pad(Math.floor(seconds / 60) % 60) + ':' + pad(seconds % 60);
  }

  function duration(ms) {
    const seconds = Math.floor(ms / 1000);
    if (seconds < 60) return seconds + ' s';
    const hours = Math.floor(seconds / 3600);
    return (hours ? hours + ' h ' : '') + (Math.floor(seconds / 60) % 60) + ' min';
  }

  function label({ phase, paused, cheering }) {
    if (cheering) return 'well done!';
    if (paused) return 'paused';
    return { idle: 'ready', focus: 'studying', break: 'break time', waiting: 'next round?' }[phase];
  }

  // The one thing the main button should do now: [action, text].
  function mainAction({ phase, paused }) {
    if (phase === 'break') return ['skipBreak', 'skip break'];
    if (phase !== 'focus') return ['start', 'start'];
    return paused ? ['resume', 'resume'] : ['pause', 'pause'];
  }

  function mood({ phase, paused, cheering }) {
    if (cheering) return 'cheer';
    return phase === 'break' || (phase === 'focus' && !paused) ? phase : 'asleep';
  }

  // A short friendly line under the bar.
  function hint({ phase, paused, progress, rounds, sessions, cheering }) {
    if (cheering) return 'round ' + rounds + ' done, a new book!';
    if (phase === 'break') return 'stretch, drink, look far away';
    if (phase === 'waiting') return 'press start when you are ready';
    if (phase === 'idle') return sessions.length ? 'well done! ready for another?' : '25 minutes earn a book';
    if (paused) return 'taking a nap';
    const minutes = Math.max(1, Math.ceil((1 - progress) * 25 - 1e-6));
    return (minutes <= 3 ? 'almost there: ' + minutes + ' min' : minutes + ' min') + ' to the next book';
  }

  // The text of a Windows notification, for an event from session.js.
  function notice(event, { rounds }) {
    if (event === 'break-end') return { title: 'Break is over', body: 'Press start when you are ready for the next round.' };
    const done = rounds === 1 ? 'Your first book is on the branch.' : 'You now have ' + rounds + ' books.';
    if (event === 'focus-end') return { title: 'Time for a break!', body: done + ' Take 5 minutes.' };
    return { title: 'Round ' + rounds + ' done!', body: done + ' Keep going, or take a short break.' };
  }

  // The one picture to show when animations are turned off in Windows.
  const still = mood => (mood === 'cheer' ? 6 : 0);

  // Frame number of the animation, from the time since the mood began. Lively moods get half frames, to move smoothly.
  function frame(mood, ms) {
    return mood === 'asleep' || mood === 'cheer' ? Math.floor(ms / 175) / 2 : Math.floor(ms / 350);
  }

  const api = { frame, still, notice, hint, mainAction, mood, clock, duration, label };
  if (typeof module !== 'undefined') module.exports = api; else root.format = api;
})(this);
