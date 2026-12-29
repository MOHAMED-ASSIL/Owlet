// The small owl's branch, drawn as plain pixels [x, y, color] like everything in pixels.js.
// The stories of the squirrel are timelines: t is the moment in the story, counted in frames.
(function (root) {
  const art = typeof module !== 'undefined' ? require('./pixels') : root.art;
  const W = 68, H = 48;
  const TOP = 22; // the row where the wood starts: the owl and the books stand on it
  const OWL_X = 35;
  const LINE = '#17171c', WOOD = ['#b07a4e', '#8a5a38', '#5f3c27'], ROPE = '#d9b98a';
  const { box, stamp, Z } = art;
  const LOOP = 112; // frames from one visit of the squirrel to the next, about 40 seconds: a visit, then peace
  const SWING = [0, 0, 1, 1, 0, 0, -1, -1];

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
    p.push(...box(63, TOP - 2, 5, 2, WOOD[0]), ...box(65, TOP - 4, 3, 2, WOOD[0]),
      ...box(64, TOP + 4, 4, 2, WOOD[1]), ...box(66, TOP + 6, 2, 2, WOOD[2]));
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
  // The squirrel, 14x10, looking left.
  const SQUIRREL = [
    '........tttt..', '..o.....tlltt.', '.ooo....ttllt.', 'okooo....ttlt.', 'ooooo....ttlt.', '.ccoooo.ttlt..',
    '..coooootttt..', '..occooooott..', '..oocooooo....'];
  const MASK = 'mkwmmm.m.ttlt.', STAND = '..oo..ooo.....', STEP = '...oo.oo......';
  const FUR = { o: '#d9713f', t: '#a84e2c', l: '#f0a06a', c: '#fff1d6', k: '#17171c', w: '#ffffff', m: '#4aa8ff' };
  function squirrel(x, y, { right, step, mask }) {
    const rows = [...SQUIRREL, step ? STEP : STAND].map((row, i) => (mask && i === 3 ? MASK : row));
    return stamp(right ? rows.map(row => [...row].reverse().join('')) : rows, x, y, FUR);
  }

  const ownerWakes = (f, rounds) => rounds > 0 && f % LOOP >= 31 && f % LOOP < 50;
  const disguised = (f, rounds) => rounds > 0 && Math.floor(f / LOOP) % 2 === 1; // after being caught, it comes back with a mask
  // The owl asleep in its hammock as three layers: ropes, owl, cloth. It opens one eye, then both.
  function hammock(x0, y, f, rounds) {
    const swing = SWING[Math.floor(f / 2) % SWING.length], t = f % LOOP, cloth = [], x1 = x0 + 24;
    for (let x = x0; x <= x1; x++) {
      const sag = Math.sin((x - x0) / 24 * Math.PI), top = Math.round(y + 13 + sag * 2), end = Math.round(y + 14 + sag * 9);
      for (let row = top; row <= end; row++) cloth.push([x + swing, row, row === top ? '#ffd98a' : (x - x0 + 3) % 6 < 2 ? '#ff6b6b' : '#22b8a6']);
    }
    const ropes = [x0, x1].flatMap(x => [...box(x, y + 3, 1, 5, '#d9b98a'), ...box(x + swing, y + 8, 1, 5, '#d9b98a')]);
    const bird = art.owl('asleep', x0 + 2, y + 4, 0).filter(([x]) => x < x0 + 22).map(([x, row, color]) => [x + swing, row, color]);
    if (ownerWakes(f, rounds)) for (const x of t < 34 ? [13] : [7, 13])
      bird.push(...box(x0 + x + swing, y + 9, 4, 4, '#fff1d6'), ...box(x0 + x + swing + (t < 41 ? 1 : 0), y + 9, 2, 2, LINE));
    return [ropes, bird, cloth];
  }

  const butterfly = (x, y, f) => stamp(f % 2 ? ['.a.a.', '.akb.', '.bkb.'] : ['aa.aa', 'aakaa', '.bkb.'],
    x + Math.round(Math.sin(f / 7) * 11), y + Math.round(Math.sin(f / 3) * 2), { a: '#ff9e4f', b: '#ffc53d', k: '#17171c' });

  // Moves from a to b while t goes from t0 to t1, and stays there.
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
    const p = squirrel(x, TOP - 10, { right, step: walking && Math.floor(f * 2) % 2, mask: disguised(f, count) });
    if (book) {
      const bx = right ? x + 12 : x - 6;
      p.push(...box(bx, TOP - 6, 8, 2, art.SPINES[(count - 1) % 5]),
        ...box(bx + 6, TOP - 6, 2, 1, '#fff1d6'), ...box(bx + 2, TOP - 6, 1, 2, '#ffffff'));
    }
    const head = x + (right ? 11 : 2);
    if (says === '!') return [...outlined(p), ...outlined(stamp(['r', 'r', 'r', '.', 'r'], head, TOP - 17, { r: '#ff6b6b' }))];
    if (says === '?') return [...outlined(p), ...outlined(stamp(['yyy', '..y', '.y.', '...', '.y.'], head - 1, TOP - 17, { y: '#ffc53d' }))];
    return outlined(p);
  }

  function pause(f, rounds) {
    const t = f % LOOP, count = Math.min(rounds, 8), guest = count ? theft(t, count) : search(t);
    const p = [...books(count - (guest && guest.book ? 1 : 0)), ...hammock(33, TOP, f, count).flatMap(outlined)];
    if (!ownerWakes(f, count)) for (const [x, y] of [[60, TOP + 8], [63, TOP + 14]]) p.push(...outlined(stamp(Z, x, y - (f % 4 > 1 ? 1 : 0))));
    return guest ? [...p, ...visitor(guest, count, f)] : p;
  }

  // --- A finished round: for once the squirrel is a friend. It runs in, they high five, dance, and it runs home. ---
  const FRIEND_X = 55;

  // Where the squirrel is at frame f of the celebration, or null when it is away.
  function friend(f, dancing, sway) {
    if (f < 2 || f >= 16) return null;
    const running = f < 5 || f >= 13, step = running && Math.floor(f * 2) % 2;
    if (f < 5) return { x: between(f, 2, 4.5, 70, FRIEND_X), up: 0, right: false, step }; // runs in
    if (f >= 13) return { x: between(f, 13, 15.5, FRIEND_X, 70), up: 0, right: true, step }; // runs home
    const up = art.hop(dancing ? f + 1 : f); // jumps with the owl for the high five, and in turns while dancing
    return { x: FRIEND_X + sway, up, right: dancing && Math.floor(f) % 4 === 3, step };
  }

  const highFive = () => outlined(stamp(['..y..', '.yyy.', 'yywyy', '.yyy.', '..y..'], 53, TOP - 15, { y: '#ffc53d', w: '#ffffff' }));

  // Notes rise from the headphones, one after another.
  function music(f) {
    return [[29, 7], [60, 8.5], [27, 10]].flatMap(([x, start]) => {
      const t = f - start;
      if (t < 0 || t >= 3) return [];
      return outlined(stamp(['.nn', '.n.', 'nn.'], x + Math.floor(t * 2) % 2, 7 - Math.floor(t * 2), { n: '#a78bfa' }));
    });
  }

  function celebration(f) {
    const dancing = f >= 7 && f < 13, sway = dancing ? [0, 1, 0, -1][Math.floor(f) % 4] : 0;
    const p = f < 7 ? art.confetti(f, W, TOP) : [];
    p.push(...outlined(art.owl('cheer', OWL_X + sway, TOP - 17, f)));
    const guest = friend(f, dancing, sway);
    if (guest) p.push(...outlined(squirrel(guest.x, TOP - 10 - guest.up, guest)));
    if (f >= 5 && f < 7) p.push(...highFive());
    if (dancing) p.push(...music(f));
    return p;
  }

  // Now and then, while studying, a leaf falls.
  function fallingLeaf(f) {
    const t = f % 100 - 60;
    if (t < 0 || t > 20) return [];
    const x = 60 + Math.round(Math.sin(t / 2) * 2), y = TOP + 6 + t;
    return outlined([[x, y, '#7ed07f'], [x + 1, y, '#3f9a5a']]);
  }

  // f: frame number, 0 when the mood began. Half frames are allowed: they make the squirrel move smoothly.
  function draw({ mood, time, rounds, f, holding }) {
    const asleep = mood === 'asleep', swing = asleep ? 0 : SWING[Math.floor(f / 2) % SWING.length];
    const p = [...sign(time, swing, mood === 'cheer'), ...wood()];
    if (asleep) p.push(...pause(f, rounds));
    else {
      p.push(...books(rounds, art.dropHeight(mood, f)));
      if (mood !== 'cheer') p.push(...outlined(art.owl(mood, OWL_X, TOP - 17, f, holding)));
      if (mood === 'focus') p.push(...fallingLeaf(f));
      if (mood === 'break') p.push(...outlined(butterfly(16, 5, f)));
    }
    p.push(...leaves(asleep)); // in front, so the squirrel peeks out from behind them
    if (mood === 'cheer') p.push(...celebration(f)); // but now it comes forward
    return p.filter(([x, y]) => x >= 0 && y >= 0 && x < W && y < H);
  }

  // Size of one drawn pixel: about 3, but always whole screen pixels, so it stays sharp.
  const cell = scale => Math.round(3 * scale) / scale;

  const api = { draw, cell, W, H, LOOP };
  if (typeof module !== 'undefined') module.exports = api; else root.branch = api;
})(this);
