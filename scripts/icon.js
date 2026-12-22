// Draws the app icon from the same pixels as the tray icon. Runs before the installer is built.
const fs = require('node:fs');
const path = require('node:path');
const { iconBitmap } = require('../src/platform');
const { icon } = require('../src/ui/pixels');

const SIZES = [16, 32, 48, 64, 128, 256]; // multiples of 16, so every size is perfectly sharp

// One picture inside an .ico file: a header, the rows from bottom to top, and an empty transparency mask.
function picture(size) {
  const header = Buffer.alloc(40), pixels = iconBitmap(icon('awake'), size), row = size * 4;
  header.writeUInt32LE(40, 0);
  header.writeInt32LE(size, 4);
  header.writeInt32LE(size * 2, 8); // the mask counts as extra height
  header.writeUInt16LE(1, 12);
  header.writeUInt16LE(32, 14);
  const rows = Array.from({ length: size }, (_, i) => pixels.subarray((size - 1 - i) * row, (size - i) * row));
  return Buffer.concat([header, ...rows, Buffer.alloc(Math.ceil(size / 32) * 4 * size)]);
}

function ico() {
  const pictures = SIZES.map(picture), list = Buffer.alloc(6 + 16 * SIZES.length);
  list.writeUInt16LE(1, 2);
  list.writeUInt16LE(SIZES.length, 4);
  let offset = list.length;
  SIZES.forEach((size, i) => {
    const at = 6 + i * 16;
    list[at] = list[at + 1] = size % 256; // 0 means 256
    list.writeUInt16LE(1, at + 4);
    list.writeUInt16LE(32, at + 6);
    list.writeUInt32LE(pictures[i].length, at + 8);
    list.writeUInt32LE(offset, at + 12);
    offset += pictures[i].length;
  });
  return Buffer.concat([list, ...pictures]);
}

const file = path.join(__dirname, '..', 'dist', 'icon.ico');
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, ico());
