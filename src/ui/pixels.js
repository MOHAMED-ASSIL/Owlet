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
  const SPINES = ['#ff6b6b', '#ffc53d', '#22b8a6', '#4aa8ff', '#ff9e4f'];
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
    p.push(...box(0, GROUND, W, 1, '#b07a4e'), ...box(0, GROUND + 1, W, 3, '#8a5a38'), ...box(0, GROUND + 4, W, 2, '#5f3c27'));
    [[4, 30, 9], [25, 31, 7], [41, 30, 12], [60, 31, 6]].forEach(([x, y, w]) => p.push(...box(x, y, w, 1, '#6f472d')));
    for (let i = 0; i < Math.min(rounds, 16); i++) {
      const left = i >= 8, n = i % 8, x = (left ? 7 : 51) + [0, 1, 0, 2, 1][i % 5], y = GROUND - 2 - n * 2;
      p.push(...box(x, y, 12, 2, SPINES[i % 5]), ...box(x + 10, y, 2, 1, '#fff1d6'), ...box(x + 2, y, 1, 2, '#ffffff'));
    }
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
  const PERCH_W = 78, PERCH_H = 42, SHELF_H = 3;
  // shelf: draw a wooden shelf to sit on, for when there is no taskbar below.
  function perch({ mood, time, rounds, f, holding, shelf }) {
    const p = [], base = PERCH_H - (shelf ? SHELF_H + 1 : 0);
    if (shelf) p.push(...box(4, base, PERCH_W - 5, 1, '#b07a4e'), ...box(4, base + 1, PERCH_W - 5, SHELF_H - 1, '#8a5a38'));
    const t = text(time, '#17171c'), w = t.w + 6, left = 33 - w;
    p.push(...box(left + Math.floor(w / 2) - 1, base - 8, 2, 8, '#8a5a38'), ...box(left, base - 18, w, 10, '#b07a4e'), ...box(left + 1, base - 17, w - 2, 8, '#fff1d6'));
    p.push(...t.pixels.map(([x, y, c]) => [left + 3 + x, base - 15 + y, c]));
    for (let i = 0; i < Math.min(rounds, 8); i++) {
      const x = 61 + [0, 1, 0, 2, 1][i % 5], y = base - 2 - i * 2;
      p.push(...box(x, y, 12, 2, SPINES[i % 5]), ...box(x + 10, y, 2, 1, '#fff1d6'), ...box(x + 2, y, 1, 2, '#ffffff'));
    }
    p.push(...owl(mood, 36, base - 17, f, holding));
    const used = new Set(p.map(([x, y]) => x + ',' + y)), edge = [];
    for (const [x, y] of p) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]])
      if (!used.has(x + dx + ',' + (y + dy))) edge.push([x + dx, y + dy, '#17171c']);
    return [...edge, ...p].filter(([x, y]) => x >= 0 && y >= 0 && x < PERCH_W && y < PERCH_H);
  }

  // The parts of the taskbar window that exist, in screen units: everything else is not there for the mouse either.
  function perchShape({ rounds, tools, shelf }, cell) {
    const g = PERCH_H - (shelf ? SHELF_H + 1 : 0), high = Math.min(rounds, 8) * 2;
    const parts = [[0, g - 19, 35, 12], [12, g - 9, 12, 9], [34, g - 22, 25, 22], [56, g - 24, 11, 24]]; // sign, post, owl, z's and steam
    if (high) parts.push([60, g - high - 1, 15, high + 1]);
    if (shelf) parts.push([0, g - 1, PERCH_W, SHELF_H + 2]);
    if (tools) parts.push([59 - 112 / cell, 0, 113 / cell, g - 17]);
    return parts.map(([x, y, w, h]) => ({ x: Math.max(0, Math.floor(x * cell)), y: Math.max(0, Math.floor(y * cell)), width: Math.ceil(w * cell) + 1, height: Math.ceil(h * cell) + 1 }));
  }

  // Size of one drawn pixel for the taskbar owl: about 3, but always whole screen pixels, so it stays sharp.
  const perchCell = scale => Math.round(3 * scale) / scale;

  const api = { perch, perchCell, perchShape, propFor, PERCH_W, PERCH_H, icon, scene, text, SCENE_W: W, SCENE_H: H };
  if (typeof module !== 'undefined') module.exports = api; else root.art = api;
})(this);
