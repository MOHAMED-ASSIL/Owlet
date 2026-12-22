// All of Owlet's pixel art. Every function returns plain pixels: [x, y, color].
(function (root) {
  const COLORS = { '#': '#a78bfa', d: '#7c5fd6', l: '#cdbcff', w: '#fff1d6', k: '#17171c', b: '#ffc53d', h: '#ff6b6b',
    c: '#22b8a6', t: '#b9a98c', m: '#4aa8ff', s: '#dfe7ff' };
  const stamp = (rows, x0, y0, colors = COLORS) => rows.flatMap((row, y) =>
    [...row].flatMap((ch, x) => (colors[ch] ? [[x0 + x, y0 + y, colors[ch]]] : [])));
  const box = (x, y, w, h, color) => Array.from({ length: w * h }, (_, i) => [x + (i % w), y + Math.floor(i / w), color]);

  // --- Tray icon, 16x16 ---
  const ICON = [
    '.....hhhhhh.....', '...hh......hh...', '..h##......##h..', '..h###....###h..', '..############..', '.hh#www##www#hh.',
    '.hh#wew##wew#hh.', '.hh#wkw##wkw#hh.', '.hh#wwwbbwww#hh.', '...####bb####...', '..############..', '.##.########.##.',
    '.#..########..#.', '....########....', '.....bb..bb.....'];
  // look: 'awake' | 'break' | 'asleep'
  function icon(look) {
    const grey = { '#': '#a3a3ae', h: '#6f6f7b', w: '#e4e4ea', b: '#d8d8e0', k: '#26262d' };
    const c = look === 'asleep' ? grey : COLORS;
    const p = stamp(ICON, 0, 0, { ...c, e: c.k });
    if (look !== 'awake') for (const x of [4, 9]) p.push(...box(x, 5, 3, 4, c['#']), ...box(x, 7, 3, 1, c.k)); // closed eyes
    return p;
  }

  // --- Owl for the panel, 20x17 ---
  const OWL = [
    '......hhhhhhhh......', '....hh........hh....', '...h.##......##.h...', '...h.###....###.h...', '...h############h...',
    '..hh#wwww##wwww#hh..', '..hh#wwww##wwww#hh..', '..hh#wwww##wwww#hh..', '..hh#wwwwbbwwww#hh..', '....#####bb#####....',
    '...##############...', '..d###llllllll###d..', '..d##llllllllll##d..', '..d##ldllddlldl##d..', '...d#llllllllll#d...',
    '....############....', '......bb....bb......'];
  const BOOK = ['cwwwwwccwwwwwc', 'cwtttwccwtttwc', 'cwwwwwccwwwwwc', 'cccccccccccccc'];
  const CALC = ['gggggggg', 'gnnnnnng', 'gnnnnnng', 'gggggggg', 'gwgwgwbg', 'gggggggg', 'gwgwgwhg', 'gggggggg'];
  const LAPTOP = ['.aaaaaaaaaaaa.', '.aaaaaaaaaaaa.', '.aaaaaccaaaaa.', '.aaaaaccaaaaa.', '.aaaaaaaaaaaa.', 'gggggggggggggg'];
  const FLASK = ['.gggg.', '.gwwg.', '.gwwg.', '.gnng.', 'gnnnng', 'gnnnng', 'gggggg'];
  const PROP_COLORS = { ...COLORS, g: '#3b4160', n: '#7ee787', a: '#c9cede' };
  // What Owlet holds while you study, chosen from the subject you type.
  const SUBJECTS = [
    ['calculator', /math|algebra|calcul|geometr|statisti|account|financ/i],
    ['laptop', /program|cod(e|ing)|computer|python|java|web|software|algorithm/i],
    ['flask', /chem|biolog|physic|scien|medic|anatom/i],
  ];
  const propFor = subject => (SUBJECTS.find(([, words]) => words.test(subject)) || ['book'])[0];
  function prop(name, x, y, f) {
    if (name === 'calculator') return stamp(CALC, x + 6, y + 10, PROP_COLORS);
    if (name === 'laptop') return stamp(LAPTOP, x + 3, y + 11, PROP_COLORS);
    if (name === 'flask') return [...stamp(FLASK, x + 7, y + 10, PROP_COLORS), [x + 9 + (f % 2), y + 13 - (f % 3), '#d6ffd9']];
    return stamp(BOOK, x + 3, y + 13);
  }
  const MUG = ['kkkk..', 'mmmmm.', 'mwmm.m', 'mmmmm.', 'mmmm..'];
  const Z = ['ssss', '..s.', '.s..', 'ssss'];
  const EYES = [5, 11];

  const hop = f => [0, 1, 2, 1][Math.floor(f * 2) % 4]; // jumping for joy
  function owl(mood, x, y, f, holding) {
    let p = [];
    if (mood === 'cheer') y -= hop(f);
    p.push(...stamp(OWL, x, y));
    if (mood === 'cheer') p.push(...box(x, y + 7, 2, 4, COLORS['#']), ...box(x + 18, y + 7, 2, 4, COLORS['#']), ...box(x + 1, y + 10, 2, 2, COLORS['#']), ...box(x + 17, y + 10, 2, 2, COLORS['#']));
    for (const ex of EYES) {
      const X = x + ex, Y = y + 5, blink = mood === 'focus' && f % 12 === 11;
      if (mood === 'asleep' || blink) p.push(...box(X, Y, 4, 4, COLORS['#']), ...box(ex === 5 ? X : X + 1, Y + 2, 3, 1, COLORS.k));
      else if (mood === 'focus') p.push(...box(X + [0, 1, 2][Math.floor(f / 2) % 3], Y + 2, 2, 2, COLORS.k)); // eyes follow the lines
      else p.push(...box(X + 1, Y + 1, 2, 1, COLORS.k), [X, Y + 2, COLORS.k], [X + 3, Y + 2, COLORS.k]); // happy
    }
    if (mood === 'focus') p.push(...prop(holding, x, y, f));
    if (mood === 'break') {
      p.push(...stamp(MUG, x + 16, y + 10));
      for (let i = 0; i < 3; i++) p.push([x + 21 + ((i + f) % 2), y + 8 - i, '#c3d0ee']);
    }
    if (mood === 'asleep') p.push(...stamp(Z, x + 21, y + 2 - (f % 4 > 1 ? 1 : 0)), ...stamp(Z, x + 25, y - 4 - (f % 4 > 1 ? 1 : 0)));
    return p;
  }

  // --- The squirrel, 14x10, looking left ---
  const SQUIRREL = ['........tttt..', '..o.....tlltt.', '.ooo....ttllt.', 'okooo....ttlt.', 'ooooo....ttlt.', '.ccoooo.ttlt..', '..coooootttt..', '..occooooott..', '..oocooooo....'];
  const MASK = 'mkwmmm.m.ttlt.', STAND = '..oo..ooo.....', STEP = '...oo.oo......';
  const FUR = { o: '#d9713f', t: '#a84e2c', l: '#f0a06a', c: '#fff1d6', k: '#17171c', w: '#ffffff', m: '#4aa8ff' };
  function squirrel(x, y, { right, step, mask }) {
    const rows = [...SQUIRREL, step ? STEP : STAND].map((row, i) => (mask && i === 3 ? MASK : row));
    return stamp(right ? rows.map(row => [...row].reverse().join('')) : rows, x, y, FUR);
  }

  const SPINES = ['#ff6b6b', '#ffc53d', '#22b8a6', '#4aa8ff', '#ff9e4f'];

  // --- Shared by the panel and the branch, so both always tell the same story ---
  const LOOP = 112; // frames from one visit of the squirrel to the next, about 40 seconds: a visit, then peace
  const SWING = [0, 0, 1, 1, 0, 0, -1, -1];
  const ownerWakes = (f, rounds) => rounds > 0 && f % LOOP >= 31 && f % LOOP < 50;
  const disguised = (f, rounds) => rounds > 0 && Math.floor(f / LOOP) % 2 === 1; // after being caught, it comes back with a mask
  const bubble = (says, x, y) => (says === '!' ? stamp(['r', 'r', 'r', '.', 'r'], x, y, { r: '#ff6b6b' })
    : says === '?' ? stamp(['yyy', '..y', '.y.', '...', '.y.'], x - 1, y, { y: '#ffc53d' })
      : says === 'love' ? stamp(['r.r', 'rrr', '.r.'], x - 1, y + 1, { r: '#ff6b6b' }) : []);

  // The owl asleep in its hammock, 25 wide, as three layers: ropes, owl, cloth. It opens one eye, then both.
  function hammock(x0, y, f, rounds) {
    const swing = SWING[Math.floor(f / 2) % SWING.length], t = f % LOOP, cloth = [], x1 = x0 + 24;
    for (let x = x0; x <= x1; x++) {
      const sag = Math.sin((x - x0) / 24 * Math.PI), top = Math.round(y + 13 + sag * 2), end = Math.round(y + 14 + sag * 9);
      for (let row = top; row <= end; row++) cloth.push([x + swing, row, row === top ? '#ffd98a' : (x - x0 + 3) % 6 < 2 ? '#ff6b6b' : '#22b8a6']);
    }
    const ropes = [x0, x1].flatMap(x => [...box(x, y + 3, 1, 5, '#d9b98a'), ...box(x + swing, y + 8, 1, 5, '#d9b98a')]);
    const bird = owl('asleep', x0 + 2, y + 4, 0).filter(([x]) => x < x0 + 22).map(([x, row, color]) => [x + swing, row, color]);
    if (ownerWakes(f, rounds)) for (const x of t < 34 ? [13] : [7, 13])
      bird.push(...box(x0 + x + swing, y + 9, 4, 4, '#fff1d6'), ...box(x0 + x + swing + (t < 41 ? 1 : 0), y + 9, 2, 2, COLORS.k));
    return [ropes, bird, cloth];
  }

  const butterfly = (x, y, f) => stamp(f % 2 ? ['.a.a.', '.akb.', '.bkb.'] : ['aa.aa', 'aakaa', '.bkb.'],
    x + Math.round(Math.sin(f / 7) * 11), y + Math.round(Math.sin(f / 3) * 2), { a: '#ff9e4f', b: '#ffc53d', k: '#17171c' });

  // --- The celebration of a finished round, 18 frames (6 seconds) ---
  // The new book drops in, a hat lands on the owl, the squirrel comes to cheer, and the hat is thrown in the air.
  const DROP = [14, 8, 3, 0, 2, 0]; // how high the new book is, frame by frame
  const dropHeight = (mood, f) => (mood === 'cheer' ? DROP[Math.floor(f)] || 0 : 0);
  const special = rounds => rounds > 0 && rounds % 4 === 0; // every fourth round: a crown and fireworks
  const CAP = ['......kk......', '...kkkkkkkk...', 'kkkkkkkkkkkkkk', '...nnnnnnnn..y', '...nnnnnnnn..y'];
  const CROWN = ['y...y...y', 'yy.yyy.yy', 'yyyyyyyyy', 'yryybyyry', 'ooooooooo'];
  // The hat, for an owl standing at x, y. It is worn through the break as well.
  function hat(mood, x, y, f, rounds) {
    if (!rounds || (mood !== 'cheer' && mood !== 'break')) return [];
    let up = 0;
    if (mood === 'cheer') up = hop(f) + (f < 4 ? Math.round((4 - f) * 5) : f >= 11 && f < 16 ? Math.round(Math.sin((f - 11) / 5 * Math.PI) * 9) : 0);
    return special(rounds) ? stamp(CROWN, x + 5, y - 3 - up, { y: '#ffc53d', o: '#e09a1b', r: '#ff6b6b', b: '#4aa8ff' })
      : stamp(CAP, x + 3, y - 3 - up, { k: '#3d5196', n: '#2c3b73', y: '#ffc53d' });
  }
  function confetti(f, w, h) {
    return Array.from({ length: 30 }, (_, i) =>
      [(i * 17 + 5 + Math.round(Math.sin(f / 2 + i))) % w, Math.floor(f * (1.6 + i % 3 * 0.5)) - (i * 7) % 24, SPINES[i % 5]]).filter(([, y]) => y >= 0 && y < h);
  }
  function fireworks(f, w, h) {
    return [[0.2, 0.35, 1], [0.78, 0.3, 4], [0.42, 0.25, 7], [0.15, 0.3, 10], [0.7, 0.35, 13]].flatMap(([cx, cy, start], i) => {
      const r = Math.floor((f - start) * 1.5);
      if (r < 0 || r > 6) return [];
      return [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]].flatMap(([dx, dy]) => [r, r - 2].filter(d => d >= 0).map((d, tail) =>
        [Math.round(cx * w + dx * d), Math.round(cy * h + dy * d), tail ? '#fff1d6' : SPINES[i]]));
    });
  }
  const party = (f, w, h, rounds) => [...(special(rounds) ? fireworks(f, w, h) : []), ...confetti(f, w, h)];
  // The squirrel cheers too: it is a friend, most of the time.
  const fan = (x, y, f, right) => (f < 5 ? [] : [...squirrel(x, y - hop(f + 1), { right }), ...(f >= 7 ? bubble('love', x + (right ? 11 : 2), y - 7 - Math.floor(f) % 2) : [])]);
  // During the break after a round, its new book twinkles.
  const twinkle = (x, y, f) => (f % 8 < 2 ? stamp(['.w.', 'www', '.w.'], x - 1, y - 1, { w: '#ffffff' }) : f % 8 < 4 ? [[x, y, '#ffffff']] : []);

  // --- The panel's scene, 72x34: night while studying, sunrise during a break ---
  const W = 72, H = 34, GROUND = 28;
  const STARS = [[6, 4], [14, 9], [22, 3], [31, 7], [43, 2], [50, 7], [10, 15], [57, 14], [3, 11], [48, 13], [66, 12], [19, 16]];
  const NIGHT = ['#111a35', '#162447', '#1d315c', '#132346'], DAWN = ['#4a3f86', '#a35f92', '#ee9a78', '#54386f'];
  // The squirrel's visit as seen from the panel. Same moments as on the branch, but it only gets as far as the post.
  function peek(f, rounds) {
    const t = f % LOOP, end = rounds ? 41 : 36;
    if (t < 5 || t >= end + 10) return [];
    const x = Math.round(t < 10 ? -8 : t < 20 ? -8 + (t - 10) : t < end ? 2 : 2 - (t - end) * 2), says = rounds ? (t >= 32 && t < 41 ? '!' : '') : (t >= 28 && t < 36 ? '?' : '');
    const right = t < end, step = (t < 20 || !right) && Math.floor(f * 2) % 2;
    return [...squirrel(x, GROUND - 10, { right, step, mask: disguised(f, rounds) }), ...bubble(says, x + 11, GROUND - 17)];
  }

  // progress: 0..1 through the round, moves the moon. rounds: books in the pile. f: frame number, 0 when the mood began.
  function scene({ mood, progress, rounds, f, holding }) {
    const dawn = mood === 'break', sky = dawn ? DAWN : NIGHT;
    const p = [...box(0, 0, W, 10, sky[0]), ...box(0, 10, W, 9, sky[1]), ...box(0, 19, W, 15, sky[2])];
    if (dawn) {
      p.push(...stamp(['..yyyy..', '.yyyyyy.', 'yyyyyyyy', 'yyyyyyyy', 'yyyyyyyy', 'yyyyyyyy', '.yyyyyy.', '..yyyy..'], 9, Math.max(11, 20 - Math.floor(f / 3)), { y: '#ffe08a' }));
      for (const [x, y, w] of [[2, 6, 9], [30, 4, 7], [50, 12, 10]]) p.push(...box(x + Math.floor(f / 12) % 6, y, w, 1, '#f3b9a8'), ...box(x + 2 + Math.floor(f / 12) % 6, y - 1, w - 4, 1, '#f3b9a8'));
    } else {
      STARS.forEach(([x, y], i) => p.push([x, y, (f + i * 3) % 14 < 2 ? '#4a5f94' : '#dfe7ff']));
      const mx = Math.round(3 + progress * 43), my = Math.round(8 - Math.sin(progress * Math.PI) * 6); // stops before the window buttons
      p.push(...stamp(['.yyyy.', 'yyyyyy', 'yyoyyy', 'yyyyoy', 'yyyyyy', '.yyyy.'], mx, my, { y: '#ffe9a8', o: '#eacb78' }));
      const s = f % 80 - 40; // now and then, a shooting star
      if (mood === 'focus' && s >= 0 && s < 5) for (let i = 0; i < 4; i++) p.push([10 + s * 4 - i, 5 + s - Math.floor(i / 2), i ? '#8fa6dc' : '#ffffff']);
    }
    for (let x = 0; x < W; x++) {
      const top = Math.round(24 + Math.sin(x / 7) * 2 + Math.sin(x / 3.1 + 1));
      p.push(...box(x, top, 1, H - top, sky[3]));
    }
    p.push(...box(0, GROUND, W, 1, '#b07a4e'), ...box(0, GROUND + 1, W, 3, '#8a5a38'), ...box(0, GROUND + 4, W, 2, '#5f3c27'));
    [[4, 30, 9], [25, 31, 7], [41, 30, 12], [60, 31, 6]].forEach(([x, y, w]) => p.push(...box(x, y, w, 1, '#6f472d')));
    if (mood === 'cheer') p.push(...party(f, W, GROUND, rounds));
    if (mood === 'asleep') p.push(...peek(f, rounds));
    if (mood === 'cheer' && rounds <= 8) p.push(...fan(3, GROUND - 10, f, true));
    if (mood === 'asleep') for (const x of [21, 48]) p.push(...box(x, 5, 2, GROUND - 5, '#8a5a38'), ...box(x, 5, 1, GROUND - 5, '#b07a4e')); // posts for the hammock
    const count = Math.min(rounds, 16);
    for (let i = 0; i < count; i++) {
      const left = i >= 8, n = i % 8, x = (left ? 7 : 51) + [0, 1, 0, 2, 1][i % 5], y = GROUND - 2 - n * 2 - (i === rounds - 1 ? dropHeight(mood, f) : 0);
      p.push(...box(x, y, 12, 2, SPINES[i % 5]), ...box(x + 10, y, 2, 1, '#fff1d6'), ...box(x + 2, y, 1, 2, '#ffffff'));
      if (dawn && i === rounds - 1) p.push(...twinkle(x + 9, y, f));
    }
    if (mood === 'asleep') {
      p.push(...hammock(23, GROUND - 24, f, rounds).flat());
      if (!ownerWakes(f, rounds)) for (const [x, y] of [[16, 6], [11, 1]]) p.push(...stamp(Z, x, y - (f % 4 > 1 ? 1 : 0)));
    } else p.push(...owl(mood, 26, GROUND - 17, f, holding), ...hat(mood, 26, GROUND - 17, f, rounds));
    if (dawn) p.push(...butterfly(11, 7, f));
    return p.filter(([x, y]) => x >= 0 && y >= 0 && x < W && y < H);
  }

  // --- Pixel lettering ---
  const GLYPHS = { 0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['##.', '.#.', '.#.', '.#.', '###'], 2: ['###', '..#', '###', '#..', '###'],
    3: ['###', '..#', '.##', '..#', '###'], 4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '###', '..#', '###'],
    6: ['###', '#..', '###', '#.#', '###'], 7: ['###', '..#', '..#', '.#.', '.#.'], 8: ['###', '#.#', '###', '#.#', '###'],
    9: ['###', '#.#', '###', '..#', '###'], ':': ['.', '#', '.', '#', '.'], O: ['###', '#.#', '#.#', '#.#', '###'],
    W: ['#...#', '#...#', '#.#.#', '#.#.#', '.#.#.'], L: ['#..', '#..', '#..', '#..', '###'], E: ['###', '#..', '##.', '#..', '###'], T: ['###', '.#.', '.#.', '.#.', '.#.'] };
  function text(str, color) {
    let x = 0; const p = [];
    for (const ch of str) { p.push(...stamp(GLYPHS[ch], x, 0, { '#': color })); x += GLYPHS[ch][0].length + 1; }
    return { pixels: p, w: x - 1, h: 5 };
  }

  const api = { box, stamp, owl, squirrel, hammock, butterfly, bubble, party, hat, fan, twinkle, dropHeight, ownerWakes, disguised, LOOP, SWING, Z, SPINES, propFor, icon, scene, text, SCENE_W: W, SCENE_H: H };
  if (typeof module !== 'undefined') module.exports = api; else root.art = api;
})(this);
