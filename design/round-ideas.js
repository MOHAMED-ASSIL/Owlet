// Ideas for the moment a round is done on the branch, to compare in branch-mockup.html. Not part of the app.
(function (root) {
  const node = typeof module !== 'undefined';
  const art = node ? require('../src/ui/pixels') : root.art, branch = node ? require('../src/ui/branch') : root.branch;
  const { outlined, wood, leaves, sign, books, squirrel, between, TOP, OWL_X } = branch.parts, { box, stamp } = art;
  const HOME = 70, FRIEND = 55;
  const owl = (f, x = OWL_X) => outlined(art.owl('cheer', x, TOP - 17, f));
  const friend = (x, f, { up = 0, ...pose } = {}) => outlined(squirrel(x, TOP - 10 - up, { step: pose.running && Math.floor(f * 2) % 2, ...pose }));
  const heart = (x, y) => outlined(stamp(['rr.rr', 'rrrrr', '.rrr.', '..r..'], x, y, { r: '#ff6b6b' }));

  // The thief brings a book for once: it carries the new one in, puts it in the row, and gets a heart.
  function delivery(f, rounds) {
    const count = Math.min(rounds, 8), slot = 3 + count * 4, placed = f >= 6, p = [...books(placed ? count : count - 1)];
    const x = f < 5 ? between(f, 0, 5, HOME, slot) : f < 8 ? slot : f < 11 ? between(f, 8, 11, slot, FRIEND) : f < 15 ? FRIEND : between(f, 15, 17.5, FRIEND, HOME);
    const running = f < 5 || (f >= 8 && f < 11) || f >= 15, right = (f >= 8 && f < 11) || f >= 15, resting = f >= 11 && f < 15;
    p.push(...friend(x, f, { running, right, up: resting ? art.hop(f) : 0 }));
    if (!placed) { // the book, carried in front and then lifted into its place
      const c = art.SPINES[(count - 1) % 5];
      p.push(...outlined(f < 5 ? [...box(x - 6, TOP - 6, 8, 2, c), ...box(x - 4, TOP - 6, 1, 2, '#ffffff')] : [...box(count * 4 - 2, TOP - 13, 3, 8, c), ...box(count * 4 - 2, TOP - 11, 3, 1, '#ffffff')]));
    }
    p.push(...owl(f < 6 ? 0 : f)); // watches, then jumps for joy
    if (resting) p.push(...heart(53, 4 - Math.floor(f) % 2));
    return p;
  }

  // They pose together: 3, 2, 1, flash! The photo then hangs under the branch.
  const MINI = ['.#...#.', '#######', '#wk#wk#', '#ww#ww#', '###b###', '.#lll#.', '..b.b..'], PAL = ['.o...tt', 'ooo..tt', 'koo.tt.', '.cooot.', '.oooo..'];
  function photo(f, rounds) {
    const p = [...books(rounds, art.dropHeight('cheer', f))], pose = f >= 4 && f < 9.5;
    const x = f < 1.5 ? HOME : f < 4 ? between(f, 1.5, 4, HOME, FRIEND) : f < 15 ? FRIEND : between(f, 15, 17.5, FRIEND, HOME);
    if (x < HOME) p.push(...friend(x, f, { running: f < 4 || f >= 15, right: f >= 15, up: !pose && f >= 4 && f < 15 ? art.hop(f + 1) : 0 }));
    p.push(...owl(pose ? 0 : f)); // stands still for the picture
    if (f >= 5 && f < 8) p.push(...outlined(art.text(String(8 - Math.floor(f)), '#ffc53d').pixels.map(([tx, ty, c]) => [27 + tx, 3 + ty, c])));
    if (f >= 8 && f < 9) for (let i = 0; i < 12; i++) { // the flash
      const a = i / 12 * Math.PI * 2;
      for (let d = 13; d < (f < 8.5 ? 17 : 21); d++) p.push([Math.round(50 + Math.cos(a) * d * 1.15), Math.round(12 + Math.sin(a) * d), i % 2 ? '#ffc53d' : '#ffe9a8']);
    }
    if (f >= 9.5) {
      const y = Math.min(TOP + 7, TOP - 8 + Math.floor((f - 9.5) * 8)), clear = f >= 12, frame = [...box(40, y, 19, 17, '#fff6e4'), ...box(42, y + 2, 15, 10, clear ? '#3a5a9c' : '#8b93a8')];
      if (clear) frame.push(...stamp(MINI, 42, y + 4), ...stamp(PAL, 50, y + 6, { o: '#d9713f', t: '#a84e2c', c: '#fff1d6', k: '#17171c' }), ...stamp(['r.r', 'rrr', '.r.'], 48, y + 13, { r: '#ff6b6b' }));
      p.unshift(...outlined([...box(49, TOP + 3, 1, Math.max(0, y - TOP - 3), '#d9b98a'), ...frame]).filter(([, py]) => py > TOP + 2)); // comes out from under the branch
    }
    return p;
  }

  // The branch blossoms from the trunk to the tip, petals fall, and one flower lands on the owl's head.
  const FLOWER = ['.pp..', 'ppqpp', '.qyq.', 'ppqpp', '..pp.'], SMALL = ['.p.', 'pyp', '.p.'], PINK = { p: '#ff9ec4', q: '#ff6fa5', y: '#ffe08a' };
  const PLACES = [[62, 10], [57, 14], [64, 18], [58, 25], [51, 23], [44, 24], [37, 23], [30, 24], [21, 23], [13, 24], [2, 22]];
  const flower = (x, y, age) => (age < 0 ? [] : age < 1 ? outlined([[x + 2, y + 2, PINK.q]]) : age < 2 ? outlined(stamp(SMALL, x + 1, y + 1, PINK)) : outlined(stamp(FLOWER, x, y, PINK)));
  function blossom(f, rounds) {
    const p = [...books(rounds, art.dropHeight('cheer', f))];
    const x = f < 4 ? HOME : f < 6.5 ? between(f, 4, 6.5, HOME, FRIEND) : f < 15 ? FRIEND : between(f, 15, 17.5, FRIEND, HOME);
    PLACES.forEach(([px, py], i) => p.push(...flower(px, py, f - 1 - i * 0.6)));
    if (x < HOME) p.push(...friend(x, f, { running: f < 6.5 || f >= 15, right: f >= 15, up: f >= 6.5 && f < 15 ? art.hop(f + 1) : 0 }));
    p.push(...owl(f));
    if (f >= 5) for (let i = 0; i < 9; i++) { // petals, beside the sign so the time stays readable
      const t = (f - 5) * 1.6 - i * 1.3;
      if (t >= 0) p.push(...outlined([[39 + (i * 11) % 27 + Math.round(Math.sin(t / 2 + i) * 2), TOP + 5 + Math.floor(t), i % 2 ? PINK.p : PINK.q]]));
    }
    if (f >= 8) p.push(...flower(OWL_X + 12, Math.min(3, Math.floor((f - 8) * 4) - 5) - (f >= 10 ? art.hop(f) : 0), 3));
    return p;
  }

  const IDEAS = { delivery, photo, blossom };
  function draw(name, { time, rounds, f }) {
    const swing = [0, 0, 1, 1, 0, 0, -1, -1][Math.floor(f / 2) % 8], scene = IDEAS[name](f, rounds);
    return [...sign(time, swing, true), ...wood(), ...leaves(false), ...scene].filter(([x, y]) => x >= 0 && y >= 0 && x < branch.W && y < branch.H);
  }
  const api = { draw, LENGTH: 18 };
  if (node) module.exports = api; else root.ideas = api;
})(this);
