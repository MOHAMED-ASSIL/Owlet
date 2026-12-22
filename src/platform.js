// Screen geometry and icon pixels. Pure functions, so they can be tested without Electron.
const MARGIN = 10;
const TASKBAR = 48; // standard Windows taskbar height

// A taskbar that hides itself is not subtracted from the free area, so room is kept for when it slides in.
const taskbarHides = ({ bounds, workArea }) => workArea.width === bounds.width && workArea.height === bounds.height;

// Puts the panel in the corner of the free screen area that is nearest to the tray icon.
function panelPosition(display, trayBounds, size) {
  const { workArea } = display;
  const gap = MARGIN + (taskbarHides(display) ? TASKBAR : 0);
  const nearRight = trayBounds.x + trayBounds.width / 2 >= workArea.x + workArea.width / 2;
  const nearBottom = trayBounds.y + trayBounds.height / 2 >= workArea.y + workArea.height / 2;
  return {
    x: Math.round(nearRight ? workArea.x + workArea.width - size.width - MARGIN : workArea.x + MARGIN),
    y: Math.round(nearBottom ? workArea.y + workArea.height - size.height - gap : workArea.y + gap),
  };
}

// The owl sits on the bottom edge of the free screen area, right corner first. offset: how far it was dragged.
// Above a taskbar that hides itself, or the taskbar would slide over the owl and catch its clicks.
function perchPosition(display, size, offset) {
  const { workArea } = display;
  const lift = taskbarHides(display) ? TASKBAR : 0;
  const corner = workArea.x + workArea.width - size.width;
  const x = Math.round(Math.min(corner, Math.max(workArea.x, corner - 8 + offset)));
  return { x, y: Math.round(workArea.y + workArea.height - size.height - lift), offset: x - corner + 8 };
}

// Turns [x, y, '#rrggbb'] pixels on a 16x16 grid into a size x size bitmap (BGRA, as Electron expects).
// Each output pixel averages the grid cells it covers, so whole multiples of 16 stay perfectly sharp.
function iconBitmap(pixels, size) {
  const GRID = 16;
  const cells = new Map();
  for (const [x, y, color] of pixels) cells.set(y * GRID + x, parseInt(color.slice(1), 16));
  const out = Buffer.alloc(size * size * 4);
  const step = GRID / size;
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let r = 0, g = 0, b = 0, alpha = 0;
      const x0 = px * step, x1 = x0 + step, y0 = py * step, y1 = y0 + step;
      for (let y = Math.floor(y0); y < Math.min(GRID, Math.ceil(y1)); y++) {
        for (let x = Math.floor(x0); x < Math.min(GRID, Math.ceil(x1)); x++) {
          const color = cells.get(y * GRID + x);
          if (color === undefined) continue;
          const part = ((Math.min(x1, x + 1) - Math.max(x0, x)) * (Math.min(y1, y + 1) - Math.max(y0, y))) / (step * step);
          r += (color >> 16) * part;
          g += ((color >> 8) & 255) * part;
          b += (color & 255) * part;
          alpha += part;
        }
      }
      // Colors are already multiplied by alpha, which is what the bitmap format wants.
      out.set([b, g, r, alpha * 255].map(v => Math.min(255, Math.round(v))), (py * size + px) * 4);
    }
  }
  return out;
}

module.exports = { taskbarHides, panelPosition, perchPosition, iconBitmap };
