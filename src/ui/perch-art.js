// The taskbar owl, painted as layered SVG: wood, feathers and light instead of pixels.
// Drawn once. Moods and props are switched with CSS classes, so an idle owl costs almost nothing.
(function (root) {
  const W = 300, H = 164, GROUND = 144;
  // Small repeatable randomness, so the feathers look natural but never change between starts.
  let seed = 7;
  const rnd = (from, to) => { seed = (seed * 16807) % 2147483647; return from + (seed / 2147483647) * (to - from); };
  const n = v => v.toFixed(1);
  const svg = (id, body) => `<svg id="${id}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${body}</svg>`;
  const stops = list => list.map(([at, color, opacity = 1]) => `<stop offset="${at}" stop-color="${color}" stop-opacity="${opacity}"/>`).join('');
  const linear = (id, list, vertical = true) => `<linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">${stops(list)}</linearGradient>`;
  const radial = (id, list, cx = 0.5, cy = 0.5, r = 0.5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops(list)}</radialGradient>`;

  // Wood: stretched noise gives the grain, a color table turns it into timber.
  const wood = (id, across, seedValue, [r, g, b]) => `<filter id="${id}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="${across}" numOctaves="5" seed="${seedValue}" result="noise"/>
    <feColorMatrix in="noise" values="1.9 0 0 0 -.45  1.9 0 0 0 -.45  1.9 0 0 0 -.45  0 0 0 0 1"/>
    <feComponentTransfer><feFuncR type="table" tableValues="${r}"/><feFuncG type="table" tableValues="${g}"/><feFuncB type="table" tableValues="${b}"/></feComponentTransfer>
    <feComposite in2="SourceGraphic" operator="in"/></filter>`;

  const defs = `<defs>
    ${wood('oak', '.012 .33', 4, ['.30 .47 .58 .50 .66', '.17 .29 .38 .32 .45', '.08 .15 .21 .17 .26'])}
    ${wood('maple', '.010 .22', 11, ['.62 .80 .87 .78 .90', '.42 .59 .67 .57 .71', '.24 .37 .45 .35 .49'])}
    ${wood('post', '.30 .012', 8, ['.28 .44 .54 .47 .60', '.16 .27 .35 .30 .40', '.08 .14 .19 .16 .23'])}
    <filter id="soft" x="-.3" y="-.6" width="1.6" height="2.2"><feGaussianBlur stdDeviation="2.4"/></filter>
    <filter id="downy" x="-.1" y="-.1" width="1.2" height="1.2"><feTurbulence type="fractalNoise" baseFrequency=".35" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="3"/></filter>
    ${linear('lightTop', [[0, '#fff', .38], [.18, '#fff', .08], [.6, '#000', 0], [1, '#000', .42]])}
    ${linear('roundPost', [[0, '#000', .45], [.35, '#fff', .16], [1, '#000', .5]], false)}
    ${radial('body', [[0, '#b98a5c'], [.55, '#8f6440'], [1, '#4e3420']], .42, .35, .75)}
    ${radial('belly', [[0, '#f4e4c8'], [.7, '#dcbd92'], [1, '#b08a5e', 0]], .5, .4, .6)}
    ${linear('wing', [[0, '#7d5636'], [.6, '#5b3c25'], [1, '#38230f']])}
    ${radial('disc', [[0, '#fff3dc'], [.6, '#e8cfa6'], [.9, '#b98f60'], [1, '#6b4a2e']])}
    ${radial('iris', [[0, '#ffd35a'], [.55, '#f0a01f'], [.9, '#a85a08'], [1, '#3a1c02']], .45, .4, .6)}
    ${linear('beak', [[0, '#f3c667'], [.5, '#c98d2e'], [1, '#6d4511']])}
    ${linear('band', [[0, '#f07f74'], [.5, '#c9473f'], [1, '#7f241f']])}
    ${radial('cup', [[0, '#ff9d90'], [.5, '#d2504a'], [1, '#7a221f']], .35, .3, .8)}
    ${linear('paper', [[0, '#fffaf0'], [1, '#d9cbb0']])}
    ${linear('metal', [[0, '#f3f5f8'], [.5, '#bcc3cd'], [1, '#7d8591']])}
    ${linear('mug', [[0, '#e9f1f7'], [.4, '#a9c3d8'], [1, '#4f6f8a']], false)}
    ${linear('dark', [[0, '#5a606e'], [1, '#23262e']])}
    ${linear('glass', [[0, '#fff', .75], [.5, '#cfe8ee', .45], [1, '#8fb7c4', .75]], false)}
  </defs>`;

  function scenery() {
    let s = defs;
    // shelf
    s += `<ellipse cx="150" cy="160" rx="140" ry="4" fill="#000" opacity=".45" filter="url(#soft)"/>`;
    s += `<rect x="6" y="${GROUND}" width="288" height="5" rx="1.5" fill="#fff" filter="url(#maple)"/><rect x="6" y="${GROUND}" width="288" height="5" rx="1.5" fill="#6b4020" opacity=".35"/>`;
    s += `<rect x="6" y="${GROUND + 5}" width="288" height="11" rx="1.5" fill="#fff" filter="url(#oak)"/><rect x="6" y="${GROUND + 5}" width="288" height="11" rx="1.5" fill="url(#lightTop)"/>`;
    s += `<path d="M6 ${GROUND + 5.3}H294" stroke="#1d0f05" stroke-opacity=".65" stroke-width=".8"/><path d="M7 ${GROUND + .5}H293" stroke="#ffe3b8" stroke-opacity=".6" stroke-width=".8"/>`;
    // sign: post, board, frame, screws
    s += `<ellipse cx="68" cy="${GROUND + 1}" rx="16" ry="2.4" fill="#1a0d04" opacity=".6" filter="url(#soft)"/>`;
    s += `<rect x="62" y="98" width="12" height="${GROUND - 98}" fill="#fff" filter="url(#post)"/><rect x="62" y="98" width="12" height="${GROUND - 98}" fill="url(#roundPost)"/>`;
    s += `<rect x="13" y="62" width="112" height="44" rx="5" fill="#000" opacity=".5" filter="url(#soft)"/>`;
    s += `<rect x="12" y="58" width="112" height="44" rx="5" fill="#fff" filter="url(#oak)"/><rect x="12" y="58" width="112" height="44" rx="5" fill="url(#lightTop)"/>`;
    s += `<rect x="18" y="64" width="100" height="32" rx="2.5" fill="#fff" filter="url(#maple)"/>`;
    s += `<path d="M18.5 95.5V66.5Q18.5 64.5 20.5 64.5H117.5" fill="none" stroke="#2a1506" stroke-opacity=".75" stroke-width="1.4"/><path d="M19 95.6H115.5Q117.6 95.6 117.6 93.5V65" fill="none" stroke="#ffe9c4" stroke-opacity=".55" stroke-width="1"/>`;
    for (const [x, y] of [[15.2, 61.2], [120.8, 61.2], [15.2, 98.8], [120.8, 98.8]])
      s += `<circle cx="${x}" cy="${y}" r="1.7" fill="url(#metal)" stroke="#2a1506" stroke-width=".5"/><path d="M${x - 1} ${y - .7}l2 1.4" stroke="#3d434c" stroke-width=".5"/>`;
    return svg('scenery', s);
  }

  // Overlapping rows of small feathers inside an ellipse.
  function feathers(cx, cy, rx, ry, fill, streak) {
    let s = '';
    for (let y = -ry, row = 0; y < ry; y += 5.2, row++) {
      const half = rx * Math.sqrt(1 - (y / ry) ** 2);
      for (let x = -half + (row % 2 ? 3 : 0); x <= half; x += 6) {
        const px = cx + x + rnd(-1.4, 1.4), py = cy + y + rnd(-1.2, 1.2), l = rnd(6, 7.6);
        s += `<path d="M${n(px - 3)} ${n(py)}Q${n(px - 2.8)} ${n(py + l)} ${n(px)} ${n(py + l)}T${n(px + 3)} ${n(py)}Z" fill="${fill}" fill-opacity="${n(rnd(.55, .95))}" stroke="#6e4b2c" stroke-opacity=".28" stroke-width=".5"/>`;
        s += `<path d="M${n(px)} ${n(py + 1.5)}V${n(py + l - 1)}" stroke="${streak}" stroke-opacity=".75" stroke-width="${n(rnd(.8, 1.4))}" stroke-linecap="round"/>`;
      }
    }
    return s;
  }

  function eye(cx, cy, side) {
    let rays = '';
    for (let a = 0; a < 360; a += 11) {
      const t = ((a + rnd(-3, 3)) * Math.PI) / 180;
      rays += `M${n(cx + Math.cos(t) * 9)} ${n(cy + Math.sin(t) * 9)}L${n(cx + Math.cos(t) * rnd(13, 16))} ${n(cy + Math.sin(t) * rnd(13, 16))}`;
    }
    return `<circle cx="${cx}" cy="${cy}" r="17" fill="url(#disc)" filter="url(#downy)"/><path d="${rays}" stroke="#8a6238" stroke-opacity=".45" stroke-width=".7"/>
      <circle cx="${cx}" cy="${cy}" r="9.4" fill="#2a1708"/>
      <g class="open"><circle cx="${cx}" cy="${cy}" r="8.4" fill="url(#iris)"/><g class="pupil"><circle cx="${cx}" cy="${cy}" r="4.7" fill="#0b0603"/><circle cx="${cx - 2}" cy="${cy - 2.6}" r="1.7" fill="#fff" fill-opacity=".95"/><circle cx="${cx + 2.2}" cy="${cy + 2.4}" r=".8" fill="#fff" fill-opacity=".5"/></g>
      <path d="M${cx - 9} ${cy - 2.5}Q${cx} ${cy - 12} ${cx + 9} ${cy - 2.5}Q${cx} ${cy - 7.6} ${cx - 9} ${cy - 2.5}Z" fill="#7a5433"/></g>
      <g class="shut"><circle cx="${cx}" cy="${cy}" r="9" fill="#b18556"/><path d="M${cx - 8} ${cy + 1}Q${cx} ${cy + 7} ${cx + 8} ${cy + 1}" fill="none" stroke="#3a210e" stroke-width="1.7" stroke-linecap="round"/></g>
      <g class="glad"><circle cx="${cx}" cy="${cy}" r="9" fill="#b18556"/><path d="M${cx - 7} ${cy + 3}Q${cx} ${cy - 6} ${cx + 7} ${cy + 3}" fill="none" stroke="#3a210e" stroke-width="1.9" stroke-linecap="round"/></g>`;
  }

  function wing(side) { // side: -1 left, 1 right
    const x = v => n(173 + side * v);
    let s = `<path d="M${x(24)} 92Q${x(43)} 98 ${x(39)} 120Q${x(36)} 134 ${x(26)} 140Q${x(19)} 118 ${x(24)} 92Z" fill="url(#wing)" filter="url(#downy)"/>`;
    for (let i = 0; i < 5; i++) s += `<path d="M${x(25 + i * 2.6)} ${n(100 + i * 1.5)}Q${x(33 + i * 1.6)} ${n(114 + i * 2)} ${x(26 + i * 2.2)} ${n(134 - i * 2)}" fill="none" stroke="${i % 2 ? '#c69a68' : '#2c1a0b'}" stroke-opacity=".55" stroke-width="1"/>`;
    return s;
  }

  const props = `
    <g class="prop book"><path d="M140 143l3-20q15-4 30 2q15-6 30-2l3 20q-18-4-33 1q-15-5-33-1Z" fill="#6d2a22"/><path d="M143 140l2.6-18q14-3 27.4 2.6V141q-14-4-30-1Z" fill="url(#paper)"/><path d="M203 140l-2.6-18q-14-3-27.4 2.6V141q14-4 30-1Z" fill="url(#paper)"/><path d="M173 124.6V141" stroke="#8d7753" stroke-width="1"/><path d="M149 127q10-1.5 19 1.5M148.5 131q10-1.5 19 1.5M148 135q10-1.5 19 1.5M197 127q-10-1.5-19 1.5M197.5 131q-10-1.5-19 1.5M198 135q-10-1.5-19 1.5" fill="none" stroke="#7c6c55" stroke-opacity=".7" stroke-width=".8"/></g>
    <g class="prop calculator"><rect x="158" y="106" width="30" height="38" rx="3.5" fill="url(#dark)" stroke="#14161b" stroke-width=".8"/><rect x="161.5" y="109.5" width="23" height="8.5" rx="1" fill="#b9cda4"/><path d="M161.5 110H184" stroke="#4b583d" stroke-width="1"/><text x="183" y="116.7" text-anchor="end" font-size="7" font-family="Consolas" fill="#26301d">3.14</text>${[0, 1, 2].map(r => [0, 1, 2, 3].map(c => `<rect x="${161.5 + c * 6}" y="${121 + r * 7}" width="5" height="5" rx="1" fill="${c === 3 ? '#e08a3c' : '#e7e9ee'}"/>`).join('')).join('')}</g>
    <g class="prop laptop"><path d="M145 114q0-3 3-3h50q3 0 3 3v27h-56Z" fill="url(#metal)" stroke="#6a717c" stroke-width=".7"/><circle cx="173" cy="126" r="3.6" fill="#fff" fill-opacity=".85"/><path d="M139 141h68q0 3-4 3h-60q-4 0-4-3Z" fill="url(#metal)" stroke="#5d646e" stroke-width=".7"/></g>
    <g class="prop flask"><path d="M167 108h12v11l11 20q2 5-3 5h-28q-5 0-3-5l11-20Z" fill="url(#glass)" stroke="#dff2f6" stroke-width=".9"/><path d="M162.5 128h21l6 11.5q1.5 3.5-2.5 3.5h-28q-4 0-2.5-3.5Z" fill="#3fae6a" fill-opacity=".85"/><ellipse cx="173" cy="128" rx="10.5" ry="1.7" fill="#8fe3ab"/><circle cx="168" cy="135" r="1.6" fill="#c9f7d7" fill-opacity=".8"/><circle cx="177" cy="132" r="1.1" fill="#c9f7d7" fill-opacity=".8"/><rect x="165" y="105.5" width="16" height="3.6" rx="1.8" fill="#e9f7fa"/></g>
    <g class="prop cup"><path d="M210 122h-1q9 0 9 8t-10 8" fill="none" stroke="#5f7f9a" stroke-width="3"/><path d="M188 118h22v21q0 5-5 5h-12q-5 0-5-5Z" fill="url(#mug)"/><ellipse cx="199" cy="118" rx="11" ry="2.6" fill="#4a2a16"/><ellipse cx="199" cy="118" rx="11" ry="2.6" fill="none" stroke="#eef5fa" stroke-width="1"/><g class="steam" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" stroke-linecap="round" filter="url(#soft)"><path d="M195 113q-4-5 0-10t0-10M203 113q4-5 0-10t0-10"/></g></g>`;

  function owl() {
    let s = `<ellipse cx="173" cy="${GROUND + 1}" rx="36" ry="3" fill="#1a0d04" opacity=".65" filter="url(#soft)"/>`;
    s += `<path d="M150 60Q146 47 141 43Q155 45 162 55ZM196 60Q200 47 205 43Q191 45 184 55Z" fill="#5b3c25" filter="url(#downy)"/>`;
    s += `<path d="M173 50C201 50 208 68 207 86C213 104 211 142 173 143C135 142 133 104 139 86C138 68 145 50 173 50Z" fill="url(#body)" filter="url(#downy)"/>`;
    for (let i = 0; i < 46; i++) { // flecks on the crown
      const a = rnd(-1, 1), y = rnd(52, 66);
      s += `<path d="M${n(173 + a * (14 + (y - 52)))} ${n(y)}q${n(a)} 2 ${n(a * 1.4)} 3.4" stroke="${i % 3 ? '#3f2814' : '#d9b88a'}" stroke-opacity=".5" stroke-width=".9" stroke-linecap="round"/>`;
    }
    s += `<ellipse cx="173" cy="118" rx="25" ry="25" fill="url(#belly)"/>` + feathers(173, 116, 23, 22, '#f0dcb8', '#7a5230');
    s += wing(-1) + wing(1);
    s += eye(159, 78, -1) + eye(187, 78, 1);
    s += `<path d="M173 66Q169 74 173 80Q177 74 173 66Z" fill="#6b4a2e"/><path d="M168.5 82Q173 77 177.5 82Q177 91 173 95Q169 91 168.5 82Z" fill="url(#beak)" stroke="#4a2d0b" stroke-width=".6"/><path d="M171.5 82.5q-.5 4 .8 8" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1"/>`;
    s += `<g stroke="#4a2d0b" stroke-width=".5" fill="url(#beak)">${[158, 163, 168, 178, 183, 188].map(x => `<path d="M${x - 2.3} 141q2.3-4 4.6 0l-.6 6q-1.7 2-3.4 0Z"/>`).join('')}</g>`;
    // headphones
    s += `<path d="M137 80C135 48 156 45.5 173 45.5S211 48 209 80" fill="none" stroke="#3b0f0d" stroke-opacity=".5" stroke-width="7.5"/><path d="M137 80C135 48 156 45.5 173 45.5S211 48 209 80" fill="none" stroke="url(#band)" stroke-width="5.6"/><path d="M144 59Q154 48 173 47.5Q183 47.5 190 50.5" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.3" stroke-linecap="round"/>`;
    for (const x of [137, 209]) s += `<rect x="${x - 6.5}" y="67" width="13" height="26" rx="6.5" fill="url(#cup)" stroke="#5a1512" stroke-width=".8"/><ellipse cx="${x - 1.5}" cy="74" rx="2" ry="4" fill="#fff" fill-opacity=".4"/>`;
    return svg('owl', s + props);
  }

  const COVERS = [['#a33a30', '#6b1f19'], ['#c99432', '#7d5614'], ['#2f7d6d', '#174a40'], ['#3f6ea3', '#203f63'], ['#8a5a9c', '#4d2d5b']];
  function books(count) {
    let s = count ? `<ellipse cx="253" cy="${GROUND + 1}" rx="34" ry="2.6" fill="#1a0d04" opacity=".6" filter="url(#soft)"/>` : '';
    for (let i = 0; i < Math.min(count, 8); i++) {
      const [light, deep] = COVERS[i % 5], x = 224 + [0, 4, 1, 6, 2][i % 5], y = GROUND - 9 * (i + 1), w = [58, 52, 56, 50, 55][i % 5];
      s += `<rect x="${x}" y="${y}" width="${w}" height="9" rx="1.6" fill="${deep}"/><rect x="${x}" y="${y}" width="${w}" height="2.2" rx="1" fill="${light}"/><rect x="${x + w - 9}" y="${y + 2}" width="8" height="5" fill="url(#paper)"/><path d="M${x + w - 9} ${y + 3.7}h8M${x + w - 9} ${y + 5.3}h8" stroke="#a8977a" stroke-width=".5"/><rect x="${x}" y="${y + 1.6}" width="${w - 9}" height="5.8" fill="${light}"/><path d="M${x + 6} ${y + 1.6}v5.8M${x + 8.5} ${y + 1.6}v5.8M${x + w - 15} ${y + 1.6}v5.8" stroke="#f0d28a" stroke-opacity=".85" stroke-width=".9"/><path d="M${x + 1} ${y + .8}h${w - 2}" stroke="#fff" stroke-opacity=".35" stroke-width=".8"/>`;
    }
    return svg('books', s);
  }

  // The parts of the window that exist: everything else is not there for the mouse either.
  function shape(rounds, tools) {
    const height = Math.min(rounds, 8) * 9;
    const parts = [[0, GROUND - 4, W, H - GROUND + 4], [4, 54, 132, 62], [56, 100, 24, GROUND - 100], [126, 32, 94, GROUND - 32]];
    if (height) parts.push([220, GROUND - height - 2, 68, height + 2]);
    if (tools) parts.push([117, 0, 112, 42]);
    return parts.map(([x, y, width, height]) => ({ x, y, width, height }));
  }

  const api = { scenery, owl, books, shape, W, H };
  if (typeof module !== 'undefined') module.exports = api; else root.perchArt = api;
})(this);
