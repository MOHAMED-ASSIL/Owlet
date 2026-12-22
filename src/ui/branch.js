// The small owl's branch, drawn as plain pixels [x, y, color] like everything in pixels.js.
(function (root) {
  const art = typeof module !== 'undefined' ? require('./pixels') : root.art;
  const W = 68, H = 48;
  const TOP = 22; // the row where the wood starts: the owl and the books stand on it
  const OWL_X = 35;
  const LINE = '#17171c', WOOD = ['#b07a4e', '#8a5a38', '#5f3c27'], ROPE = '#d9b98a';
  const { box, stamp, LOOP, SWING } = art;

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

  function leaves(asleep) {
    const colors = { a: '#7ed07f', b: '#3f9a5a' }, up = ['..ab', 'aabb', 'aab.'], down = ['ab..', 'aabb', '.abb'];
    return outlined([...stamp(up, 60, TOP - 6, colors), ...stamp(up, 63, TOP - 10, colors), ...(asleep ? [] : stamp(down, 59, TOP + 4, colors))]);
  }

  // The time, on a wooden sign that swings gently on two ropes. It shines gold when a round is done.
  function sign(time, swing, golden) {
    const t = art.text(time, LINE), w = t.w + 6, left = 17 - Math.floor(w / 2), x = left + swing, y = TOP + 8, p = [];
    for (const rope of [left + 2, left + w - 3]) p.push(...box(rope, TOP + 3, 1, 3, ROPE), ...box(rope + swing, TOP + 6, 1, 2, ROPE));
    p.push(...box(x, y, w, 9, WOOD[0]), ...box(x, y + 9, w, 1, WOOD[1]), ...box(x + 1, y + 1, w - 2, 8, golden ? '#ffd45e' : '#fff1d6'));
    p.push(...t.pixels.map(([tx, ty, color]) => [x + 3 + tx, y + 3 + ty, color]));
    return outlined(p);
  }

  // One book per round, side by side. There is room for 8. drop: how high above the branch the newest one still is.
  function books(count, drop = 0) {
    const p = [];
    for (let i = 0; i < Math.min(count, 8); i++) {
      const x = 2 + i * 4, h = [9, 7, 8, 10, 8][i % 5], y = TOP - h - (i === count - 1 ? drop : 0);
      p.push(...outlined([...box(x, y, 3, h, art.SPINES[i % 5]), ...box(x, y + 2, 3, 1, '#ffffff')]));
    }
    return p;
  }

  // --- Paused: the owl sleeps in a hammock, and a squirrel comes looking for books. ---
  const between = (t, t0, t1, a, b) => Math.round(a + (b - a) * Math.min(1, Math.max(0, (t - t0) / (t1 - t0))));

  // Both stories say where the squirrel is at moment t, or null when it is away.
  const at = (x, more) => ({ x, right: false, walking: false, book: false, says: '', ...more });

  // With books: it tries to steal one, and never gets away with it.
  function theft(t, count) {
    const shelf = 3 + count * 4, caught = Math.round((shelf + 62) / 2); // caught halfway to the trunk
    if (t < 5) return null;
    if (t < 10) return at(between(t, 5, 7, 68, 60)); // looks around the trunk
    if (t < 20) return at(between(t, 10, 20, 60, shelf), { walking: true }); // tiptoes to the books
    if (t < 25) return at(shelf);
    if (t < 32) return at(between(t, 25, 32, shelf, caught), { right: true, walking: true, book: true }); // walks off with one
    if (t < 41) return at(caught, { right: t < 36, book: true, says: '!' }); // caught: does not move
    if (t < 48) return at(between(t, 41, 48, caught, shelf), { walking: true, book: true }); // brings it back
    if (t < 52) return at(shelf);
    if (t < 60) return at(between(t, 52, 60, shelf, 70), { right: true, walking: true }); // runs away
    return null;
  }

  // Without books: it searches, finds nothing and leaves. The owl has nothing to protect, so it sleeps on.
  function search(t) {
    const empty = 12;
    if (t < 5) return null;
    if (t < 10) return at(between(t, 5, 7, 68, 60));
    if (t < 20) return at(between(t, 10, 20, 60, empty), { walking: true });
    if (t < 32) return at(empty, { right: t >= 24 && t < 28, says: t < 28 ? '' : '?' }); // looks left, right and left again
    if (t < 36) return at(empty, { right: true, says: '?' });
    if (t < 52) return at(between(t, 36, 52, empty, 70), { right: true, walking: true }); // walks home slowly
    return null;
  }

  function visitor({ x, right, walking, book, says }, count, f) {
    const p = art.squirrel(x, TOP - 10, { right, step: walking && Math.floor(f * 2) % 2, mask: art.disguised(f, count) });
    if (book) {
      const bx = right ? x + 12 : x - 6;
      p.push(...box(bx, TOP - 6, 8, 2, art.SPINES[(count - 1) % 5]), ...box(bx + 6, TOP - 6, 2, 1, '#fff1d6'), ...box(bx + 2, TOP - 6, 1, 2, '#ffffff'));
    }
    return [...outlined(p), ...outlined(art.bubble(says, x + (right ? 11 : 2), TOP - 17))];
  }

  function pause(f, rounds) {
    const t = f % LOOP, count = Math.min(rounds, 8), guest = count ? theft(t, count) : search(t);
    const p = [...books(count - (guest && guest.book ? 1 : 0)), ...art.hammock(33, TOP, f, count).flatMap(outlined)];
    if (!art.ownerWakes(f, count)) for (const [x, y] of [[60, TOP + 8], [63, TOP + 14]]) p.push(...outlined(stamp(art.Z, x, y - (f % 4 > 1 ? 1 : 0))));
    return guest ? [...p, ...visitor(guest, count, f)] : p;
  }

  // Now and then, while studying, a leaf falls.
  function fallingLeaf(f) {
    const t = f % 100 - 60;
    return t < 0 || t > 20 ? [] : outlined([[60 + Math.round(Math.sin(t / 2) * 2), TOP + 6 + t, '#7ed07f'], [61 + Math.round(Math.sin(t / 2) * 2), TOP + 6 + t, '#3f9a5a']]);
  }

  // f: frame number, 0 when the mood began. Half frames are allowed: they make the squirrel move smoothly.
  function draw({ mood, time, rounds, f, holding }) {
    const asleep = mood === 'asleep', swing = asleep ? 0 : SWING[Math.floor(f / 2) % SWING.length];
    const p = [...sign(time, swing, mood === 'cheer' && Math.floor(f) % 4 < 2), ...wood()];
    if (asleep) p.push(...pause(f, rounds));
    else {
      if (mood === 'cheer') p.push(...art.party(f, W, TOP, rounds));
      p.push(...books(rounds, art.dropHeight(mood, f)), ...outlined(art.owl(mood, OWL_X, TOP - 17, f, holding)), ...outlined(art.hat(mood, OWL_X, TOP - 17, f, rounds)));
      if (mood === 'focus') p.push(...fallingLeaf(f));
      if (mood === 'break') p.push(...outlined(art.butterfly(16, 5, f)));
      if (mood === 'break' && rounds >= 1 && rounds <= 8) p.push(...outlined(art.twinkle(rounds * 4 - 1, TOP - 6, f)));
    }
    p.push(...leaves(asleep)); // in front, so the squirrel peeks out from behind them
    if (mood === 'cheer') p.push(...outlined(art.fan(56, TOP - 10, f, false))); // but it comes forward to cheer
    return p.filter(([x, y]) => x >= 0 && y >= 0 && x < W && y < H);
  }

  // Size of one drawn pixel: about 3, but always whole screen pixels, so it stays sharp.
  const cell = scale => Math.round(3 * scale) / scale;

  const api = { draw, cell, W, H, LOOP };
  if (typeof module !== 'undefined') module.exports = api; else root.branch = api;
})(this);
