// The small owl on its branch. It only shows the state: it has no controls and sends nothing back.
const body = document.body;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let state = null;
let mood = '';
let since = 0; // when the mood began
let drawn = '';

function draw() {
  if (!state) return;
  const c = document.getElementById('owl').getContext('2d');
  c.clearRect(0, 0, branch.W, branch.H);
  const pixels = branch.draw({
    mood,
    time: format.clock(state.seconds),
    rounds: state.rounds,
    f: calm.matches ? format.still(mood) : format.frame(mood, performance.now() - since),
    holding: art.propFor(state.subject),
  });
  for (const [x, y, color] of pixels) {
    c.fillStyle = color;
    c.fillRect(x, y, 1, 1);
  }
}

owlet.onState(next => {
  state = next;
  const now = format.mood(state);
  if (now !== mood) since = performance.now();
  mood = now;
  body.classList.toggle('out', state.perched);
  body.classList.toggle('near', state.near);
  draw();
});

function fitToScreen() {
  const cell = branch.cell(devicePixelRatio);
  body.style.setProperty('--cell', cell + 'px');
  // Start on a whole screen pixel, and let the branch touch the edge of the screen.
  body.style.setProperty('--left', Math.ceil((innerWidth - branch.W * cell) * devicePixelRatio) / devicePixelRatio + 'px');
}
addEventListener('resize', fitToScreen);
fitToScreen();

setInterval(() => {
  if (!state || !state.perched) return;
  const next = mood + format.frame(mood, performance.now() - since);
  if (next === drawn) return;
  drawn = next;
  draw();
}, 175);
