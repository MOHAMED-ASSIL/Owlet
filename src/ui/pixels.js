// All of Owlet's pixel art. Every drawing function returns a list of plain pixels: [x, y, color].
// Later pixels cover earlier ones, so the order is the order of painting: background first.
// In all drawing code, p is the list being built and f is the frame number, 0 when the mood began.
(function (root) {
  const COLORS = { '#': '#a78bfa', d: '#7c5fd6', l: '#cdbcff', w: '#fff1d6', k: '#17171c', b: '#ffc53d', h: '#ff6b6b',
    c: '#22b8a6', t: '#b9a98c', m: '#4aa8ff', s: '#dfe7ff' };
  // Turns text rows into pixels: each letter is a color, and any other character stays empty.
  const stamp = (rows, x0, y0, colors = COLORS) => rows.flatMap((row, y) =>
    [...row].flatMap((ch, x) => (colors[ch] ? [[x0 + x, y0 + y, colors[ch]]] : [])));
  // A filled rectangle.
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
  // \b: only at the start of a word, so that "aftermath" is not math and "barcode" is not code.
  const SUBJECTS = [
    ['calculator', /\b(math|account|financ)|algebra|calcul|geometr|statisti/i],
    ['laptop', /\b(cod(e|ing)|web)|program|computer|python|java|software|algorithm/i],
    ['flask', /\b(chem|medic|anatom)|chemi|biolog|physics|scien/i],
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

  const hop = f => [0, 1, 2, 1][Math.floor(f * 2) % 4]; // jumping for joy

  function eyes(mood, x, y, f) {
    const p = [], blink = mood === 'focus' && f % 12 === 11;
    for (const side of ['left', 'right']) {
      const ex = x + (side === 'left' ? 5 : 11), ey = y + 5;
      if (mood === 'asleep' || blink) p.push(...box(ex, ey, 4, 4, COLORS['#']), ...box(side === 'left' ? ex : ex + 1, ey + 2, 3, 1, COLORS.k));
      else if (mood === 'focus') p.push(...box(ex + [0, 1, 2][Math.floor(f / 2) % 3], ey + 2, 2, 2, COLORS.k)); // follow the lines
      else p.push(...box(ex + 1, ey + 1, 2, 1, COLORS.k), [ex, ey + 2, COLORS.k], [ex + 3, ey + 2, COLORS.k]); // happy
    }
    return p;
  }

  function raisedWings(x, y) {
    const parts = [[0, 7, 4], [18, 7, 4], [1, 10, 2], [17, 10, 2]]; // [x, y, height]
    return parts.flatMap(([wx, wy, h]) => box(x + wx, y + wy, 2, h, COLORS['#']));
  }

  function hotDrink(x, y, f) {
    const steam = [0, 1, 2].map(i => [x + 21 + ((i + f) % 2), y + 8 - i, '#c3d0ee']);
    return [...stamp(MUG, x + 16, y + 10), ...steam];
  }

  function snoring(x, y, f) {
    const up = f % 4 > 1 ? 1 : 0;
    return [...stamp(Z, x + 21, y + 2 - up), ...stamp(Z, x + 25, y - 4 - up)];
  }

  // x, y: the top left corner. holding: what is in its wings while studying, from propFor.
  function owl(mood, x, y, f, holding) {
    if (mood === 'cheer') y -= hop(f);
    const p = stamp(OWL, x, y);
    if (mood === 'cheer') p.push(...raisedWings(x, y));
    p.push(...eyes(mood, x, y, f));
    if (mood === 'focus') p.push(...prop(holding, x, y, f));
    if (mood === 'break') p.push(...hotDrink(x, y, f));
    if (mood === 'asleep') p.push(...snoring(x, y, f));
    return p;
  }

  const SPINES = ['#ff6b6b', '#ffc53d', '#22b8a6', '#4aa8ff', '#ff9e4f'];

  // --- A finished round, 16 frames (5.6 seconds): the new book drops in and the owl jumps for joy ---
  const DROP = [14, 8, 3, 0, 2, 0]; // how high the new book is, frame by frame
  const dropHeight = (mood, f) => (mood === 'cheer' ? DROP[Math.floor(f)] || 0 : 0);
  const confetti = (f, w, h) => Array.from({ length: 14 }, (_, i) => [
    (i * 17 + 5 + Math.round(Math.sin(f / 2 + i))) % w,
    Math.floor(f * (1.6 + i % 3 * 0.5)) - (i * 7) % 14,
    SPINES[i % 5],
  ]).filter(([, y]) => y >= 0 && y < h);

  // In the panel, a graduation cap lands on the owl and is thrown in the air at the end.
  const CAP = ['......kk......', '...kkkkkkkk...', 'kkkkkkkkkkkkkk', '...nnnnnnnn..y', '...nnnnnnnn..y'];
  function cap(x, y, f) {
    const up = hop(f) + (f < 4 ? Math.round((4 - f) * 5) : f > 12 ? Math.round((f - 12) * 6) : 0);
    return stamp(CAP, x + 3, y - 3 - up, { k: '#3d5196', n: '#2c3b73', y: '#ffc53d' });
  }

  // --- The panel's scene, 72x34: night while studying, sunrise during a break ---
  const W = 72, H = 34, GROUND = 28;
  const STARS = [[6, 4], [14, 9], [22, 3], [31, 7], [43, 2], [50, 7], [10, 15], [57, 14], [3, 11], [48, 13], [66, 12], [19, 16]];
  const NIGHT = ['#111a35', '#162447', '#1d315c', '#132346'], DAWN = ['#4a3f86', '#a35f92', '#ee9a78', '#54386f'];

  function sunrise(f) {
    const sun = ['..yyyy..', '.yyyyyy.', 'yyyyyyyy', 'yyyyyyyy', 'yyyyyyyy', 'yyyyyyyy', '.yyyyyy.', '..yyyy..'];
    const p = stamp(sun, 9, Math.max(11, 20 - Math.floor(f / 3)), { y: '#ffe08a' });
    const drift = Math.floor(f / 12) % 6;
    for (const [x, y, w] of [[2, 6, 9], [30, 4, 7], [50, 12, 10]]) // clouds
      p.push(...box(x + drift, y, w, 1, '#f3b9a8'), ...box(x + 2 + drift, y - 1, w - 4, 1, '#f3b9a8'));
    return p;
  }

  function nightSky(progress, f) {
    const stars = STARS.map(([x, y], i) => [x, y, (f + i * 3) % 14 < 2 ? '#4a5f94' : '#dfe7ff']); // each twinkles in turn
    const moon = ['.yyyy.', 'yyyyyy', 'yyoyyy', 'yyyyoy', 'yyyyyy', '.yyyy.'];
    const x = Math.round(3 + progress * 43), y = Math.round(8 - Math.sin(progress * Math.PI) * 6); // stops before the window buttons
    return [...stars, ...stamp(moon, x, y, { y: '#ffe9a8', o: '#eacb78' })];
  }

  function shootingStar(f) {
    const t = f % 80 - 40; // only now and then
    if (t < 0 || t >= 5) return [];
    return [0, 1, 2, 3].map(i => [10 + t * 4 - i, 5 + t - Math.floor(i / 2), i ? '#8fa6dc' : '#ffffff']);
  }

  function hills(color) {
    const p = [];
    for (let x = 0; x < W; x++) {
      const top = Math.round(24 + Math.sin(x / 7) * 2 + Math.sin(x / 3.1 + 1));
      p.push(...box(x, top, 1, H - top, color));
    }
    return p;
  }

  function desk() {
    const grain = [[4, 30, 9], [25, 31, 7], [41, 30, 12], [60, 31, 6]]; // [x, y, width]
    return [
      ...box(0, GROUND, W, 1, '#b07a4e'), ...box(0, GROUND + 1, W, 3, '#8a5a38'), ...box(0, GROUND + 4, W, 2, '#5f3c27'),
      ...grain.flatMap(([x, y, w]) => box(x, y, w, 1, '#6f472d')),
    ];
  }

  // Two piles of 8: first on the right of the owl, then on the left. drop: how high above the pile the newest book still is.
  function bookPiles(rounds, drop) {
    const p = [];
    for (let i = 0; i < Math.min(rounds, 16); i++) {
      const x = (i < 8 ? 51 : 7) + [0, 1, 0, 2, 1][i % 5]; // not perfectly straight
      const y = GROUND - 2 - (i % 8) * 2 - (i === rounds - 1 ? drop : 0);
      p.push(...box(x, y, 12, 2, SPINES[i % 5]), ...box(x + 10, y, 2, 1, '#fff1d6'), ...box(x + 2, y, 1, 2, '#ffffff'));
    }
    return p;
  }

  // progress: 0 to 1 through the round, moves the moon. rounds: books in the piles.
  function scene({ mood, progress, rounds, f, holding }) {
    const sky = mood === 'break' ? DAWN : NIGHT;
    const p = [...box(0, 0, W, 10, sky[0]), ...box(0, 10, W, 9, sky[1]), ...box(0, 19, W, 15, sky[2])];
    p.push(...(mood === 'break' ? sunrise(f) : nightSky(progress, f)));
    if (mood === 'focus') p.push(...shootingStar(f));
    p.push(...hills(sky[3]), ...desk());
    if (mood === 'cheer') p.push(...confetti(f, W, GROUND));
    p.push(...bookPiles(rounds, dropHeight(mood, f)));
    p.push(...owl(mood, 26, GROUND - 17, f, holding));
    if (mood === 'cheer') p.push(...cap(26, GROUND - 17, f));
    return p.filter(([x, y]) => x >= 0 && y >= 0 && x < W && y < H);
  }

  // --- Pixel lettering ---
  const GLYPHS = { 0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['##.', '.#.', '.#.', '.#.', '###'], 2: ['###', '..#', '###', '#..', '###'],
    3: ['###', '..#', '.##', '..#', '###'], 4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '###', '..#', '###'],
    6: ['###', '#..', '###', '#.#', '###'], 7: ['###', '..#', '..#', '.#.', '.#.'], 8: ['###', '#.#', '###', '#.#', '###'],
    9: ['###', '#.#', '###', '..#', '###'], ':': ['.', '#', '.', '#', '.'], O: ['###', '#.#', '#.#', '#.#', '###'],
    W: ['#...#', '#...#', '#.#.#', '#.#.#', '.#.#.'], L: ['#..', '#..', '#..', '#..', '###'],
    E: ['###', '#..', '##.', '#..', '###'], T: ['###', '.#.', '.#.', '.#.', '.#.'] };
  function text(str, color) {
    let x = 0; const p = [];
    for (const ch of str) { p.push(...stamp(GLYPHS[ch], x, 0, { '#': color })); x += GLYPHS[ch][0].length + 1; }
    return { pixels: p, w: x - 1, h: 5 };
  }

  const api = { box, stamp, owl, hop, confetti, dropHeight, Z, SPINES, propFor, icon, scene, text, SCENE_W: W, SCENE_H: H };
  if (typeof module !== 'undefined') module.exports = api; else root.art = api;
})(this);
