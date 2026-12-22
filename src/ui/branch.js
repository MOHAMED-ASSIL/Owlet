// The small owl's branch, drawn as plain pixels [x, y, color] like everything in pixels.js.
(function (root) {
  const art = typeof module !== 'undefined' ? require('./pixels') : root.art;
  const W = 68, H = 48;
  const TOP = 22; // the row where the wood starts: the owl and the books stand on it
  const OWL_X = 35;
  const LINE = '#17171c', WOOD = ['#b07a4e', '#8a5a38', '#5f3c27'], ROPE = '#d9b98a';
  const SWING = [0, 0, 1, 1, 0, 0, -1, -1];
  const { box, stamp } = art;

  // A dark edge around a shape, so it shows on any page.
  function outlined(pixels) {
    const used = new Set(pixels.map(([x, y]) => x + ',' + y)), edge = [];
    for (const [x, y] of pixels) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]])
      if (!used.has((x + dx) + ',' + (y + dy))) edge.push([x + dx, y + dy, LINE]);
    return [...edge, ...pixels];
  }

  function wood() {
    const p = [];
    for (let x = 1; x < W; x++) p.push([x, TOP, WOOD[0]], ...box(x, TOP + 1, 1, x < 8 ? 1 : x < 58 ? 2 : 3, WOOD[1])); // thinner at the tip
    for (const [x, w] of [[11, 6], [24, 4], [36, 8], [52, 5]]) p.push(...box(x, TOP + 1, w, 1, WOOD[2]));
    p.push(...box(63, TOP - 2, 5, 2, WOOD[0]), ...box(65, TOP - 4, 3, 2, WOOD[0]), ...box(64, TOP + 4, 4, 2, WOOD[1]), ...box(66, TOP + 6, 2, 2, WOOD[2]));
    return outlined(p);
  }

  function leaves() {
    const colors = { a: '#7ed07f', b: '#3f9a5a' }, up = ['..ab', 'aabb', 'aab.'], down = ['ab..', 'aabb', '.abb'];
    return outlined([...stamp(up, 60, TOP - 6, colors), ...stamp(up, 63, TOP - 10, colors), ...stamp(down, 59, TOP + 4, colors)]);
  }

  // The time, on a wooden sign that swings gently on two ropes.
  function sign(time, swing) {
    const t = art.text(time, LINE), w = t.w + 6, left = 17 - Math.floor(w / 2), x = left + swing, y = TOP + 8, p = [];
    for (const rope of [left + 2, left + w - 3]) p.push(...box(rope, TOP + 3, 1, 3, ROPE), ...box(rope + swing, TOP + 6, 1, 2, ROPE));
    p.push(...box(x, y, w, 9, WOOD[0]), ...box(x, y + 9, w, 1, WOOD[1]), ...box(x + 1, y + 1, w - 2, 8, '#fff1d6'));
    p.push(...t.pixels.map(([tx, ty, color]) => [x + 3 + tx, y + 3 + ty, color]));
    return outlined(p);
  }

  // One book per round, side by side. There is room for 8.
  function books(count) {
    const p = [];
    for (let i = 0; i < Math.min(count, 8); i++) {
      const x = 2 + i * 4, h = [9, 7, 8, 10, 8][i % 5];
      p.push(...box(x, TOP - h, 3, h, art.SPINES[i % 5]), ...box(x, TOP - h + 2, 3, 1, '#ffffff'));
    }
    return outlined(p);
  }

  function draw({ mood, time, rounds, f, holding }) {
    const swing = mood === 'asleep' ? 0 : SWING[Math.floor(f / 2) % SWING.length];
    return [...sign(time, swing), ...wood(), ...leaves(), ...books(rounds), ...outlined(art.owl(mood, OWL_X, TOP - 17, f, holding))]
      .filter(([x, y]) => x >= 0 && y >= 0 && x < W && y < H);
  }

  // Size of one drawn pixel: about 3, but always whole screen pixels, so it stays sharp.
  const cell = scale => Math.round(3 * scale) / scale;

  const api = { draw, cell, W, H };
  if (typeof module !== 'undefined') module.exports = api; else root.branch = api;
})(this);
