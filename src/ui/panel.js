// Shows the state it receives and reports clicks. All timer rules live in session.js.
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let state = null;
let mood = '';
let since = 0; // when the mood began
let drawn = '';
let shownTime = '';
let shownLog = '';

$('bar').append(...Array.from({ length: 25 }, () => document.createElement('i')));

function paint(canvas, pixels) {
  const c = canvas.getContext('2d');
  c.clearRect(0, 0, canvas.width, canvas.height);
  for (const [x, y, color] of pixels) {
    c.fillStyle = color;
    c.fillRect(x, y, 1, 1);
  }
}

function letters(canvas, text, color, size) {
  const { pixels, w, h } = art.text(text, color);
  canvas.width = w;
  canvas.height = h;
  canvas.style.width = w * size + 'px';
  canvas.style.height = h * size + 'px';
  paint(canvas, pixels);
}

function drawScene() {
  if (!state) return;
  paint($('scene'), art.scene({
    mood,
    progress: state.phase === 'break' ? 1 : state.progress,
    rounds: state.rounds,
    f: calm.matches ? format.still(mood) : format.frame(mood, performance.now() - since),
    holding: art.propFor(state.subject),
  }));
}

function drawLog() {
  const rows = [['total focus', state.totalMs], ...[...state.sessions].reverse().map(s => [s.subject, s.focusMs])]
    .map(([name, ms]) => [name, format.duration(ms)]);
  const key = JSON.stringify(rows);
  $('log').hidden = !state.sessions.length;
  if (key === shownLog) return; // rebuilding would reset the scroll position
  shownLog = key;
  $('log').replaceChildren(...rows.map(texts => {
    const row = document.createElement('li');
    row.append(...texts.map(text => Object.assign(document.createElement('span'), { textContent: text })));
    return row;
  }));
}

function show(next) {
  state = next;
  const now = format.mood(state);
  if (now !== mood) since = performance.now();
  mood = now;
  const time = format.clock(state.seconds);
  if (time !== shownTime) {
    shownTime = time;
    letters($('time'), time, '#fff1d6', time.length > 5 ? 5 : 7);
    $('time').setAttribute('aria-label', time);
  }
  $('state').textContent = format.label(state);
  $('rounds').textContent = state.rounds + (state.rounds === 1 ? ' round' : ' rounds');
  $('hint').textContent = format.hint(state);
  $('bar').className = state.cheering ? 'party' : state.phase === 'break' ? 'break' : '';
  const full = Math.floor(state.progress * 25 + 1e-6), moving = state.phase === 'break' || (state.phase === 'focus' && !state.paused);
  [...$('bar').children].forEach((block, i) => {
    block.classList.toggle('on', i < full);
    block.classList.toggle('now', moving && i === full);
  });
  if (document.activeElement !== $('subject')) $('subject').value = state.subject;
  $('go').textContent = format.mainAction(state)[1];
  $('stop').disabled = state.phase === 'idle';
  $('shrink').hidden = state.phase === 'idle';
  for (const button of document.querySelectorAll('[data-mode]')) {
    button.setAttribute('aria-pressed', button.dataset.mode === state.mode);
    button.disabled = state.phase !== 'idle';
  }
  drawLog();
  drawScene();
}

$('go').onclick = () => owlet.act(format.mainAction(state)[0]);
$('shrink').onclick = () => owlet.view('minimize');
$('hide').onclick = () => owlet.view('hide');
$('stop').onclick = () => owlet.act('stop');
$('subject').oninput = () => owlet.act('setSubject', $('subject').value);
$('subject').onkeydown = event => {
  if (event.key !== 'Enter') return;
  $('subject').blur();
  if (state.phase === 'idle') owlet.act('start');
};
for (const button of document.querySelectorAll('[data-mode]')) button.onclick = () => owlet.act('setMode', button.dataset.mode);

letters($('logo'), 'OWLET', '#a78bfa', 3);
new ResizeObserver(() => owlet.setHeight(document.body.offsetHeight)).observe(document.body);
setInterval(() => {
  if (document.hidden) return;
  const next = mood + format.frame(mood, performance.now() - since);
  if (next === drawn) return;
  drawn = next;
  drawScene();
}, 175);
owlet.onState(show);
