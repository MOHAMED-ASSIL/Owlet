// The taskbar owl: a clean cartoon logo with bold outlines and two-tone shading, drawn as SVG.
// Drawn once. Moods and props are switched with CSS classes, so an idle owl costs almost nothing.
(function (root) {
  const W = 300, H = 164, GROUND = 144;
  const INK = '#2a1a4a'; // outline of the owl and its things
  const BARK = '#4b2814'; // outline of everything wooden
  const svg = (id, body) => `<svg id="${id}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${body}</svg>`;
  const line = (d, color, width, more = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;

  function scenery() {
    let s = `<defs>
      <clipPath id="boardClip"><rect x="19" y="65" width="98" height="30" rx="5"/></clipPath>
      <clipPath id="shelfClip"><rect x="7" y="${GROUND}" width="286" height="15" rx="5"/></clipPath></defs>`;
    // shelf: light top edge, warm front, a few flowing grain lines and two knots
    s += `<rect x="7" y="${GROUND}" width="286" height="15" rx="5" fill="#b9703a"/><g clip-path="url(#shelfClip)">
      <rect x="7" y="${GROUND}" width="286" height="5" fill="#e6a765"/><rect x="7" y="${GROUND + 11.5}" width="286" height="4" fill="#94522a"/>
      ${line(`M14 ${GROUND + 8.5}H58q8 0 12-1.8t12 1.8H128M150 ${GROUND + 9}h42M206 ${GROUND + 8}q8-2 16 0t16 0h34`, '#94522a', 1.3)}
      <ellipse cx="139" cy="${GROUND + 8.5}" rx="4.2" ry="1.9" fill="#94522a"/><ellipse cx="282" cy="${GROUND + 8.3}" rx="3.4" ry="1.7" fill="#94522a"/></g>
      <rect x="7" y="${GROUND}" width="286" height="15" rx="5" fill="none" stroke="${BARK}" stroke-width="2.2"/>`;
    // post
    s += `<path d="M61 100h14v${GROUND - 101}h-14Z" fill="#b9703a"/><path d="M69 100h6v${GROUND - 101}h-6Z" fill="#94522a"/><path d="M61 102h14v5h-14Z" fill="#6d3a1c" opacity=".55"/>${line(`M65 112v12M65 130v6`, '#e6a765', 1.4)}<path d="M61 100v${GROUND - 101}M75 100v${GROUND - 101}" stroke="${BARK}" stroke-width="2.2"/>`;
    // sign: rounded frame, pale board, pegs in the corners
    s += `<rect x="11" y="57" width="114" height="46" rx="11" fill="#b9703a"/><path d="M11 91v1q0 11 11 11h92q11 0 11-11v-1q0 8-11 8H22q-11 0-11-8Z" fill="#94522a"/>${line('M22 60.2h92', '#e6a765', 2)}
      <rect x="11" y="57" width="114" height="46" rx="11" fill="none" stroke="${BARK}" stroke-width="2.2"/>
      <rect x="19" y="65" width="98" height="30" rx="5" fill="#ffdfa9"/><g clip-path="url(#boardClip)"><rect x="19" y="65" width="98" height="4" fill="#e0a868" opacity=".7"/>${line('M17 74q12-3 20 0M99 88q10 3 20 0M103 73q8-2 16 0M17 89q9 2 15 0', '#edbd7c', 1.5)}</g>
      <rect x="19" y="65" width="98" height="30" rx="5" fill="none" stroke="${BARK}" stroke-width="1.6"/>`;
    return svg('scenery', s);
  }

  function eye(cx, cy, side) {
    return `<circle cx="${cx}" cy="${cy}" r="16.5" fill="#fff6e4"/><path d="M${cx - 16.5} ${cy}a16.5 16.5 0 0 0 33 0a16.5 13.5 0 0 1-33 0Z" fill="#ecd9c4"/><circle cx="${cx}" cy="${cy}" r="16.5" fill="none" stroke="${INK}" stroke-width="2.2"/>
      <g class="open"><g class="pupil"><circle cx="${cx - side * 2}" cy="${cy}" r="9" fill="${INK}"/><path d="M${cx - side * 2 - 6.5} ${cy + 3.5}a7 7 0 0 0 13 0a8 5 0 0 1-13 0Z" fill="#7d5cf0"/><circle cx="${cx - side * 2 - 2.8}" cy="${cy - 3.2}" r="3.3" fill="#fff"/><circle cx="${cx - side * 2 + 3.4}" cy="${cy + 2.6}" r="1.4" fill="#fff"/></g></g>
      <g class="shut"><path d="M${cx - 15.4} ${cy + 1.5}a15.4 15.4 0 0 1 30.8 0q-15.4 7-30.8 0Z" fill="#8b6cf0"/>${line(`M${cx - 10} ${cy + 3}q10 6.5 20 0`, INK, 2.8)}</g>
      <g class="glad">${line(`M${cx - 8.5} ${cy + 4}q8.5-12 17 0`, INK, 3.2)}</g>`;
  }

  const BODY = 'M173 47C199 47 212 66 211 91C216 121 203 145 173 145C143 145 130 121 135 91C134 66 147 47 173 47Z';

  const PROPS = `<g stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
    <g class="prop book"><path d="M141 121q16-5 32 3q16-8 32-3v22q-16-4-32 2q-16-6-32-2Z" fill="#ff6b6b"/><path d="M145 118q14-4 28 4v20q-14-6-28-3Z" fill="#fffaf0"/><path d="M201 118q-14-4-28 4v20q14-6 28-3Z" fill="#efe3d0"/><path d="M151 124.5q8-1.5 15 2M151 130.5q8-1.5 15 2M195 124.5q-8-1.5-15 2M195 130.5q-8-1.5-15 2" fill="none" stroke="#b9a3c9" stroke-width="1.8"/></g>
    <g class="prop calculator"><rect x="157" y="106" width="32" height="38" rx="6" fill="#465078"/><rect x="162" y="111" width="22" height="9" rx="2.5" fill="#8df0a9" stroke-width="1.5"/><g stroke="none">${[0, 1, 2].map(r => [0, 1, 2].map(c => `<circle cx="${165 + c * 8}" cy="${125.5 + r * 6.4}" r="2.4" fill="${c === 2 ? '#ffc53d' : '#fff6e4'}"/>`).join('')).join('')}</g></g>
    <g class="prop laptop"><path d="M146 119q0-4 4-4h46q4 0 4 4v24h-54Z" fill="#cdd5ec"/><path d="M178 116h18q3 0 3 3v23h-34Z" fill="#aab4d6" stroke="none"/><path d="M146 119q0-4 4-4h46q4 0 4 4v24h-54Z" fill="none"/><circle cx="173" cy="128" r="4" fill="#fff" stroke="none"/><rect x="139" y="140" width="68" height="5" rx="2.5" fill="#e8ecf8"/></g>
    <g class="prop flask"><path d="M167 109v11l-11 18q-3 6 3 6h28q6 0 3-6l-11-18v-11" fill="#e6f7ff"/><path d="M161.5 130h23l5 8.5q2 4.5-3 4.5h-27q-5 0-3-4.5Z" fill="#4fdc8c" stroke="none"/><path d="M167 109v11l-11 18q-3 6 3 6h28q6 0 3-6l-11-18v-11" fill="none"/><rect x="163.5" y="105.5" width="19" height="5" rx="2.5" fill="#fff"/><g stroke="none" fill="#d3ffe3"><circle cx="169" cy="136" r="2"/><circle cx="177" cy="133" r="1.5"/><circle cx="180" cy="139" r="1.3"/></g></g>
    <g class="prop cup"><path d="M210 124h2q7 0 7 6.5t-8 6.5" fill="none" stroke-width="6"/><path d="M210 124h2q7 0 7 6.5t-8 6.5" fill="none" stroke="#4aa8ff" stroke-width="2.6"/><path d="M188 119h23v19q0 6-6 6h-11q-6 0-6-6Z" fill="#4aa8ff"/><path d="M203 120h7v18q0 5-5 5h-5q3-1 3-6Z" fill="#2f86dc" stroke="none"/><path d="M188 119h23v19q0 6-6 6h-11q-6 0-6-6Z" fill="none"/><ellipse cx="199.5" cy="119" rx="11.5" ry="3" fill="#7a4425"/><g class="steam" fill="none" stroke="#fff"><path d="M196 111q-4-4 0-8M203 111q-4-4 0-8" stroke="${INK}" stroke-width="4.4"/><path d="M196 111q-4-4 0-8M203 111q-4-4 0-8" stroke-width="2.2"/></g></g></g>`;

  function owl() {
    let s = `<defs><clipPath id="bodyClip"><path d="${BODY}"/></clipPath></defs>`;
    s += `<g stroke="${INK}" stroke-width="2.2" stroke-linejoin="round">`;
    // feet, ear tufts, body
    for (const x of [159, 187]) s += `<path d="M${x - 9} 146q0-6 4.5-6q2.5 0 4.5 2q2-2 4.5-2q4.5 0 4.5 6Z" fill="#ffc53d"/>`;
    s += `<path d="M145 66Q140 50 143 40Q155 43 166 52ZM201 66Q206 50 203 40Q191 43 180 52Z" fill="#6c4bd8"/>`;
    s += `<path d="${BODY}" fill="#9575f5"/></g>`;
    s += `<g clip-path="url(#bodyClip)"><path d="M196 44C206 74 206 118 172 146H222V44Z" fill="#7553e2"/><path d="M151 56q8-6 18-6" fill="none" stroke="#c4b0ff" stroke-width="4" stroke-linecap="round"/>`;
    s += `<ellipse cx="173" cy="126" rx="25" ry="27" fill="#ddd0ff"/><path d="M191 107Q200 122 188 146H204V104Z" fill="#c0abfb"/>`;
    for (const [y, xs] of [[111, [163, 173, 183]], [119, [158, 168, 178, 188]], [127, [163, 173, 183]], [135, [168, 178]]])
      s += xs.map(x => line(`M${x - 3.2} ${y}q3.2 4 6.4 0`, '#9a7df2', 1.9)).join('');
    s += '</g>';
    s += `<path d="${BODY}" fill="none" stroke="${INK}" stroke-width="2.4"/>`;
    // wings
    for (const side of [-1, 1]) {
      const x = v => (173 + side * v).toFixed(1);
      s += `<path d="M${x(35)} 97Q${x(47)} 108 ${x(42)} 126Q${x(38)} 137 ${x(28)} 138Q${x(25)} 116 ${x(35)} 97Z" fill="${side < 0 ? '#7d5cea' : '#6442cf'}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;
      s += line(`M${x(36.5)} 124q${side * -2.5} 5 ${side * -6} 7`, INK, 1.6, 'opacity=".55"');
    }
    s += eye(158, 80, -1) + eye(188, 80, 1);
    s += `<path d="M166.5 86Q173 81 179.5 86Q178 95 173 99Q168 95 166.5 86Z" fill="#ffc53d" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M175 85.5q2.8.8 2.6 2q-1.2 6-4 8.6q2-5 1.4-10.6Z" fill="#ef9d1f"/>`;
    s += `<g class="blush" fill="#ff8fa0" opacity=".75"><ellipse cx="146" cy="99" rx="4.6" ry="2.6"/><ellipse cx="200" cy="99" rx="4.6" ry="2.6"/></g>`;
    // headphones
    const band = 'M137 78C135 49 153 41 173 41S211 49 209 78';
    s += line(band, INK, 9.4) + line(band, '#ff6b6b', 5.4) + line('M144 57Q154 45.5 172 44.5', '#ffb3ab', 1.8);
    for (const side of [-1, 1]) {
      const x = 173 + side * 36.5;
      s += `<rect x="${x - 7.5}" y="66" width="15" height="28" rx="7.5" fill="#ff6b6b" stroke="${INK}" stroke-width="2.4"/><path d="M${x + 1.5} 67.8q4.5 1 4.5 6.2v12q0 5-4.5 6.2Z" fill="#e0484f"/>${line(`M${x - 3} 73v6`, '#ffc9c2', 2.2)}`;
    }
    return svg('owl', s + PROPS);
  }

  const COVERS = [['#ff6b6b', '#d94650'], ['#ffc53d', '#e39a1c'], ['#2fc4b2', '#1b9486'], ['#4aa8ff', '#2f80d6'], ['#ff9e4f', '#dd7728']];
  function books(count) {
    let s = '';
    for (let i = 0; i < Math.min(count, 8); i++) {
      const [light, deep] = COVERS[i % 5], x = 225 + [0, 4, 1, 6, 2][i % 5], y = GROUND - 9 * (i + 1), w = [58, 52, 56, 50, 55][i % 5];
      s += `<g class="volume"><rect x="${x}" y="${y}" width="${w}" height="9" rx="2.5" fill="${light}"/><path d="M${x + 1} ${y + 6}h${w - 2}v1q0 2-2 2h-${w - 4}q-2 0-2-2Z" fill="${deep}"/><path d="M${x + w - 10} ${y + 2.4}h9v4.4h-9q-2-2.2 0-4.4Z" fill="#fff6e4"/><path d="M${x + 7} ${y + 1}v7M${x + 11} ${y + 1}v7" stroke="#fff" stroke-opacity=".8" stroke-width="1.7"/><rect x="${x}" y="${y}" width="${w}" height="9" rx="2.5" fill="none" stroke="${INK}" stroke-width="1.8"/></g>`;
    }
    return svg('books', s);
  }

  // The parts of the window that exist: everything else is not there for the mouse either.
  function shape(rounds, tools) {
    const height = Math.min(rounds, 8) * 9;
    const parts = [[0, GROUND - 4, W, H - GROUND + 4], [6, 52, 124, 56], [56, 100, 24, GROUND - 100], [124, 32, 98, GROUND - 32]];
    if (height) parts.push([220, GROUND - height - 2, 68, height + 2]);
    if (tools) parts.push([117, 0, 112, 42]);
    return parts.map(([x, y, width, height]) => ({ x, y, width, height }));
  }

  const api = { scenery, owl, books, shape, W, H };
  if (typeof module !== 'undefined') module.exports = api; else root.perchArt = api;
})(this);
