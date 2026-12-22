// Text shared by the tray and the panel.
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

  const api = { clock, duration, label };
  if (typeof module !== 'undefined') module.exports = api; else root.format = api;
})(this);
