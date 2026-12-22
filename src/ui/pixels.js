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

  // Light comes from the top left: each color has a lighter and a darker tone.
  const TONES = { '#a78bfa': ['#c3adff', '#8465e0'], '#ff6b6b': ['#ff9c94', '#d6454f'], '#cdbcff': ['#e2d8ff', '#b29df0'], '#fff1d6': ['#fffaf0', '#ead6b4'], '#ffc53d': ['#ffdc7a', '#e09a1b'], '#7c5fd6': ['#8f72e6', '#6244bd'] };
  function shade(pixels, x, y) {
    return pixels.map(([px, py, color]) => {
      const tones = TONES[color];
      if (!tones) return [px, py, color];
      const u = px - x, v = py - y; // position inside the 20x17 owl
      if (color === '#fff1d6') return [px, py, v >= 8 ? tones[1] : color]; // eyes: soft shadow at the bottom
      if (color === '#ffc53d') return [px, py, u === 7 || u === 10 || u === 13 ? tones[1] : color];
      if (color === '#cdbcff') return [px, py, v <= 11 ? tones[0] : u >= 13 || v >= 14 ? tones[1] : color];
      if (color === '#ff6b6b') return [px, py, v === 0 || u === 2 ? tones[0] : u >= 17 || (v >= 8 && u < 4) ? tones[1] : color];
      if (u >= 14 || v >= 15) return [px, py, tones[1]];
      if ((v <= 4 && u <= 9) || (u <= 4 && v <= 11)) return [px, py, tones[0]];
      return [px, py, color];
    });
  }

  function owl(mood, x, y, f, holding) {
    let p = [];
    if (mood === 'cheer') y -= f % 2 ? 3 : 0;
    p.push(...stamp(OWL, x, y));
    if (mood === 'cheer') p.push(...box(x, y + 7, 2, 4, COLORS['#']), ...box(x + 18, y + 7, 2, 4, COLORS['#']), ...box(x + 1, y + 10, 2, 2, COLORS['#']), ...box(x + 17, y + 10, 2, 2, COLORS['#']));
    for (const ex of EYES) {
      const X = x + ex, Y = y + 5, blink = mood === 'focus' && f % 12 === 11;
      if (mood === 'asleep' || blink) p.push(...box(X, Y, 4, 4, COLORS['#']), ...box(ex === 5 ? X : X + 1, Y + 2, 3, 1, COLORS.k));
      else if (mood === 'focus') p.push(...box(X + [0, 1, 2][Math.floor(f / 2) % 3], Y + 2, 2, 2, COLORS.k)); // eyes follow the lines
      else p.push(...box(X + 1, Y + 1, 2, 1, COLORS.k), [X, Y + 2, COLORS.k], [X + 3, Y + 2, COLORS.k]); // happy
    }
    p = shade(p, x, y);
    if (mood === 'focus' && f % 12 !== 11) for (const ex of EYES) p.push([x + ex + [0, 1, 2][Math.floor(f / 2) % 3], y + 7, '#ffffff']); // shine in the eyes
    if (mood === 'focus') p.push(...prop(holding, x, y, f));
    if (mood === 'break') {
      p.push(...stamp(MUG, x + 16, y + 10));
      for (let i = 0; i < 3; i++) p.push([x + 21 + ((i + f) % 2), y + 8 - i, '#c3d0ee']);
    }
    if (mood === 'asleep') p.push(...stamp(Z, x + 21, y + 2 - (f % 4 > 1 ? 1 : 0)), ...stamp(Z, x + 25, y - 4 - (f % 4 > 1 ? 1 : 0)));
    return p;
  }

  // --- Night scene, 72x34 ---
  const W = 72, H = 34, GROUND = 28;
  const STARS = [[6, 4], [14, 9], [22, 3], [31, 7], [43, 2], [52, 8], [60, 4], [67, 10], [10, 15], [57, 14], [3, 11], [48, 13]];
  // progress: 0..1 through the round, moves the moon. rounds: books in the pile. f: frame number.
  function scene({ mood, progress, rounds, f, holding }) {
    const p = [...box(0, 0, W, 10, '#111a35'), ...box(0, 10, W, 9, '#162447'), ...box(0, 19, W, 15, '#1d315c')];
    STARS.forEach(([x, y], i) => p.push([x, y, (f + i * 3) % 14 < 2 ? '#4a5f94' : '#dfe7ff']));
    const mx = Math.round(3 + progress * 59), my = Math.round(9 - Math.sin(progress * Math.PI) * 7);
    p.push(...stamp(['.yyyy.', 'yyyyyy', 'yyoyyy', 'yyyyoy', 'yyyyyy', '.yyyy.'], mx, my, { y: '#ffe9a8', o: '#eacb78' }));
    for (let x = 0; x < W; x++) {
      const top = Math.round(24 + Math.sin(x / 7) * 2 + Math.sin(x / 3.1 + 1));
      p.push(...box(x, top, 1, H - top, '#132346'));
    }
    p.push(...box(0, GROUND, W, 1, WOOD.shine), ...plank(0, GROUND + 1, W, 4, GRAIN, [WOOD.light, WOOD.mid, WOOD.dark]), ...box(0, GROUND + 5, W, 1, WOOD.deep));
    for (let i = 0; i < Math.min(rounds, 16); i++) p.push(...book((i >= 8 ? 7 : 51), GROUND, i % 8, COVERS[i % 5]));
    p.push(...owl(mood, 26, GROUND - 17, f, holding));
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

  // --- Owlet on the taskbar: transparent, with a dark outline so it shows on any page ---
  const PERCH_W = 78, PERCH_H = 44, PERCH_GROUND = 38;
  const WOOD = { shine: '#eab676', light: '#d1935a', mid: '#b5753f', dark: '#935a2e', deep: '#6d3f1f' };

  const GRAIN = [[3, 0, 9, 1], [15, 1, 6, 1], [24, 0, 5, 0], [31, 1, 11, 1], [45, 0, 8, 1], [56, 1, 5, 0], [63, 0, 7, 1], [6, 2, 7, 1], [38, 2, 6, 1], [58, 2, 9, 1]]; // x, y, length, dark

  // Planks get their grain from fixed streaks, so the wood never flickers.
  function plank(x, y, w, h, grain, tones) {
    const p = box(x, y, w, h, tones[1]);
    for (const [gx, gy, gw, dark] of grain) p.push(...box(x + gx, y + gy, gw, 1, dark ? tones[2] : tones[0]));
    return p;
  }

  function shelf() {
    const g = PERCH_GROUND;
    return [
      ...box(2, g, 74, 1, WOOD.shine),
      ...plank(2, g + 1, 74, 3, GRAIN, [WOOD.light, WOOD.mid, WOOD.dark]),
      // two knots
      [20, g + 2, WOOD.deep], [21, g + 2, WOOD.deep], [55, g + 2, WOOD.deep],
      ...box(2, g + 4, 74, 1, WOOD.deep),
    ];
  }

  function sign(time) {
    const t = text(time, '#4a2812'), w = t.w + 8, left = 34 - w, top = PERCH_GROUND - 21, mid = left + Math.floor(w / 2) - 1;
    return [
      ...box(mid, top + 12, 3, 9, WOOD.mid), ...box(mid, top + 12, 1, 9, WOOD.light), ...box(mid + 2, top + 12, 1, 9, WOOD.dark), ...box(mid, top + 12, 3, 1, WOOD.deep),
      ...box(left, top, w, 12, WOOD.mid), ...box(left, top, w, 1, WOOD.shine), ...box(left, top + 1, 1, 10, WOOD.light), ...box(left + w - 1, top + 1, 1, 10, WOOD.dark), ...box(left, top + 11, w, 1, WOOD.dark),
      ...plank(left + 2, top + 2, w - 4, 8, [[1, 0, 5, 1], [w - 11, 0, 4, 1], [3, 7, 6, 1], [w - 9, 7, 3, 1]], ['#ffeac2', '#f8d79f', '#e9bd7c']),
      ...box(left + 2, top + 1, w - 4, 1, WOOD.deep),
      ...t.pixels.map(([x, y, c]) => [left + 4 + x, top + 3 + y, c]),
    ];
  }

  const COVERS = [['#ff8a85', '#d6454f'], ['#ffdc7a', '#e09a1b'], ['#4fd8c6', '#16897b'], ['#7cc3ff', '#2b7fd0'], ['#ffba7d', '#db7526']];
  function book(left, ground, n, [light, deep]) {
    const x = left + [0, 1, 0, 2, 1][n % 5], y = ground - 2 - n * 2;
    return [...box(x, y, 12, 1, light), ...box(x, y + 1, 12, 1, deep), ...box(x + 10, y, 2, 1, '#fff1d6'), [x + 2, y, '#ffffff'], [x + 2, y + 1, '#f3e3e3']];
  }

  const pile = rounds => Array.from({ length: Math.min(rounds, 8) }, (_, i) => book(61, PERCH_GROUND, i, COVERS[i % 5])).flat();

  function perch({ mood, time, rounds, f, holding }) {
    const bird = owl(mood, 36, PERCH_GROUND - 17, f, holding)
      .filter(([, , color]) => rounds < 5 || color !== COLORS.s); // a high pile leaves no room for the z's
    const things = [...shelf(), ...sign(time), ...pile(rounds), ...bird];
    const used = new Set(things.map(([x, y]) => x + ',' + y)), edge = [];
    for (const [x, y] of things) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]])
      if (!used.has(x + dx + ',' + (y + dy))) edge.push([x + dx, y + dy, '#1f1430']);
    return [...edge, ...things].filter(([x, y]) => x >= 0 && y >= 0 && x < PERCH_W && y < PERCH_H);
  }

  // The parts of the taskbar window that exist, in screen units: everything else is not there for the mouse either.
  function perchShape(rounds, tools, cell) {
    const g = PERCH_GROUND, high = Math.min(rounds, 8) * 2;
    const parts = [[0, g - 1, PERCH_W, 7], [0, g - 22, 36, 14], [12, g - 9, 12, 9], [35, g - 22, 25, 22]];
    if (high) parts.push([60, g - high - 1, 15, high + 1]);
    if (rounds < 5) parts.push([56, g - 24, 11, 24]); // the z's and the steam
    const rects = parts.map(([x, y, w, h]) => ({ x: Math.floor(x * cell), y: Math.max(0, Math.floor(y * cell)), width: Math.ceil(w * cell) + 1, height: Math.ceil(h * cell) + 1 }));
    if (tools) rects.push({ x: Math.floor(46 * cell) - 57, y: 0, width: 114, height: Math.ceil((g - 17) * cell) });
    return rects;
  }

  // Size of one drawn pixel for the taskbar owl: about 3, but always whole screen pixels, so it stays sharp.
  const perchCell = scale => Math.round(3 * scale) / scale;

  const api = { perch, perchCell, perchShape, propFor, PERCH_W, PERCH_H, icon, scene, text, SCENE_W: W, SCENE_H: H };
  if (typeof module !== 'undefined') module.exports = api; else root.art = api;
})(this);
