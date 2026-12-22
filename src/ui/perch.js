// The small owl on its branch. It only shows the state: it has no controls and sends nothing back.
const body = document.body;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const CHEER_FRAMES = 8;
let state = null;
let frame = 0;
let cheer = 0;

function draw() {
  if (!state) return;
  const c = document.getElementById('owl').getContext('2d');
  c.clearRect(0, 0, branch.W, branch.H);
  const pixels = branch.draw({
    mood: format.mood(state, cheer),
    time: format.clock(state.seconds),
    rounds: state.rounds,
    f: calm.matches ? 0 : frame,
    holding: art.propFor(state.subject),
  });
  for (const [x, y, color] of pixels) {
    c.fillStyle = color;
    c.fillRect(x, y, 1, 1);
  }
}

owlet.onState(next => {
  if (state && next.rounds > state.rounds) cheer = CHEER_FRAMES;
  state = next;
  body.classList.toggle('out', state.perched);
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
  frame++;
  if (cheer) cheer--;
  draw();
}, 350);
