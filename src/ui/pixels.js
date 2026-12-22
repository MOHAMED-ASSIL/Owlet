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

  const SPINES = ['#ff6b6b', '#ffc53d', '#22b8a6', '#4aa8ff', '#ff9e4f'];

  // --- A finished round, 13 frames (4.5 seconds): the new book drops in and the owl jumps for joy ---
  const DROP = [14, 8, 3, 0, 2, 0]; // how high the new book is, frame by frame
  const dropHeight = (mood, f) => (mood === 'cheer' ? DROP[Math.floor(f)] || 0 : 0);
  const confetti = (f, w, h) => Array.from({ length: 14 }, (_, i) =>
    [(i * 17 + 5 + Math.round(Math.sin(f / 2 + i))) % w, Math.floor(f * (1.6 + i % 3 * 0.5)) - (i * 7) % 14, SPINES[i % 5]]).filter(([, y]) => y >= 0 && y < h);

  // In the panel, a graduation cap lands on the owl and is thrown in the air at the end.
  const CAP = ['......kk......', '...kkkkkkkk...', 'kkkkkkkkkkkkkk', '...nnnnnnnn..y', '...nnnnnnnn..y'];
  function cap(x, y, f) {
    const up = hop(f) + (f < 4 ? Math.round((4 - f) * 5) : f > 9 ? Math.round((f - 9) * 6) : 0);
    return stamp(CAP, x + 3, y - 3 - up, { k: '#3d5196', n: '#2c3b73', y: '#ffc53d' });
  }

  // --- Dreams: while the owl sleeps in the panel, a small cloud, 28x14, shows what it dreams of ---
  const MINI = ['.#...#.', '#######', '#wk#wk#', '#ww#ww#', '###b###', '.#lll#.', '..b.b..'];
  const DREAMS = [
    t => [ // a superhero
      ...[[3, 3, 3], [12, 11, 2], [22, 4, 4], [26, 9, 3]].flatMap(([x, y, v]) => box(((x - Math.floor(t * v)) % 28 + 28) % 28, y, 3, 1, '#7fa8e8')),
      ...stamp(Math.floor(t) % 2 ? ['rrr.', 'rrrr', '.rrr', 'rr..'] : ['.rr.', 'rrrr', 'rrrr', '.rr.'], 6, 5 + Math.floor(t) % 2, { r: '#ff6b6b' }), ...stamp(MINI, 10, 3 + Math.floor(t) % 2)],
    t => { // graduation day
      const y = Math.floor(t) % 4 === 1 ? 1 : 0;
      return [...Array.from({ length: 9 }, (_, i) => [1 + (i * 7) % 26, Math.floor(i * 5 + t) % 14, SPINES[i % 5]]),
        ...stamp(MINI, 10, 6 - y), ...stamp(['...kkk...', 'kkkkkkkkk', '..kkkkk.y', '........y'], 9, 3 - y, { k: '#26304f', y: '#ffc53d' })];
    },
    t => [ // a trip to the moon
      ...[[4, 3], [9, 11], [14, 2], [24, 11], [18, 8]].filter((_, i) => Math.floor(t + i) % 5).map(([x, y]) => [x, y, '#dfe7ff']), ...stamp(['.yyy.', 'yyyoy', 'yoyyy', '.yyy.'], 21, 2, { y: '#ffe9a8', o: '#eacb78' }),
      ...stamp(['...r...', '..www..', '.wwwww.', '.wmmmw.', '.wmmmw.', '.wwwww.', 'rwwwwwr', 'r.....r', Math.floor(t) % 2 ? '..yyy..' : '...y...'], 1 + Math.floor(t * 0.7), 4 - Math.floor(t / 5), { r: '#ff6b6b', w: '#f1f3fa', m: '#a78bfa', y: '#ffc53d' })],
  ];
  function dream(f) {
    const t = f % 24, which = Math.floor(f / 24) % DREAMS.length, small = [[28, 13, '#f1f3fa'], [30, 15, '#f1f3fa']];
    if (t < 2) return small; // one dream ends, the next begins
    const inside = (x, y) => y >= 0 && y < 14 && x >= 0 && x < 28 && !((x < 2 || x > 25) && (y < 2 || y > 11)) && !((x < 1 || x > 26) && (y < 4 || y > 9)) && !((x < 4 || x > 23) && (y < 1 || y > 12));
    const deep = (x, y) => inside(x - 1, y) && inside(x + 1, y) && inside(x, y - 1) && inside(x, y + 1);
    const cloud = Array.from({ length: 28 * 14 }, (_, i) => [i % 28, Math.floor(i / 28)]).filter(([x, y]) => inside(x, y)).map(([x, y]) => [x, y, deep(x, y) ? '#3a5a9c' : '#f1f3fa']);
    return [...small, ...cloud, ...DREAMS[which](t).filter(([x, y]) => deep(x, y))];
  }

  // --- The panel's scene, 72x34: night while studying, sunrise during a break ---
  const W = 72, H = 34, GROUND = 28;
  const STARS = [[6, 4], [14, 9], [22, 3], [31, 7], [43, 2], [50, 7], [10, 15], [57, 14], [3, 11], [48, 13], [66, 12], [19, 16]];
  const NIGHT = ['#111a35', '#162447', '#1d315c', '#132346'], DAWN = ['#4a3f86', '#a35f92', '#ee9a78', '#54386f'];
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
    if (mood === 'cheer') p.push(...confetti(f, W, GROUND));
    const count = Math.min(rounds, 16);
    for (let i = 0; i < count; i++) {
      const left = i >= 8, n = i % 8, x = (left ? 7 : 51) + [0, 1, 0, 2, 1][i % 5], y = GROUND - 2 - n * 2 - (i === rounds - 1 ? dropHeight(mood, f) : 0);
      p.push(...box(x, y, 12, 2, SPINES[i % 5]), ...box(x + 10, y, 2, 1, '#fff1d6'), ...box(x + 2, y, 1, 2, '#ffffff'));
    }
    p.push(...owl(mood, 26, GROUND - 17, f, holding));
    if (mood === 'cheer') p.push(...cap(26, GROUND - 17, f));
    if (mood === 'asleep') p.push(...dream(f));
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

  const api = { box, stamp, owl, confetti, dropHeight, Z, SPINES, propFor, icon, scene, text, SCENE_W: W, SCENE_H: H };
  if (typeof module !== 'undefined') module.exports = api; else root.art = api;
})(this);
