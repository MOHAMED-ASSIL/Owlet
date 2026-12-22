// How a state is put into words and moods, shared by the tray, the panel and the taskbar owl.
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

  function label({ phase, paused }) {
    if (paused) return 'paused';
    return { idle: 'ready', focus: 'studying', break: 'break time', waiting: 'next round?' }[phase];
  }

  // The one thing the main button should do now: [action, text].
  function mainAction({ phase, paused }) {
    if (phase === 'break') return ['skipBreak', 'skip break'];
    if (phase !== 'focus') return ['start', 'start'];
    return paused ? ['resume', 'resume'] : ['pause', 'pause'];
  }

  function mood({ phase, paused }, cheer) {
    if (cheer) return 'cheer';
    return phase === 'break' || (phase === 'focus' && !paused) ? phase : 'asleep';
  }

  const api = { mainAction, mood, clock, duration, label };
  if (typeof module !== 'undefined') module.exports = api; else root.format = api;
})(this);
