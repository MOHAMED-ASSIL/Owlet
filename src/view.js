// The rules for which of its three sizes the owl has: the panel (open), on its branch (minimized) or only
// the tray icon (hidden). No Electron and no real clock, so they can be tested. main.js moves the windows.
const SAME_CLICK = 250; // milliseconds

function createView() {
  let open = false;
  let closeTo = 'minimized'; // where the owl goes when the panel closes: 'minimized' | 'hidden'
  let closedAt = -Infinity;

  return {
    open() { open = true; },

    // Returns whether there was anything to close.
    close(now) {
      if (!open) return false;
      open = false;
      closedAt = now;
      return true;
    },

    // What a click on the tray icon should do: 'open', 'close' or nothing.
    // The click first takes focus from the panel, which closes it. The same click must not open it again.
    click(now) {
      if (open) return 'close';
      return now - closedAt > SAME_CLICK ? 'open' : null;
    },

    closeTo(size) { if (size === 'minimized' || size === 'hidden') closeTo = size; },

    // The branch only exists during a session.
    size(phase) {
      if (open) return 'open';
      return phase === 'idle' ? 'hidden' : closeTo;
    },
  };
}

module.exports = { createView };
