// The small owl. It only shows the state: it has no controls and sends nothing back.
const body = document.body;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const CHEER_FRAMES = 8;
let state = null;
let frame = 0;
let cheer = 0;

function draw() {
  if (!state) return;
  const c = document.getElementById('owl').getContext('2d');
  c.clearRect(0, 0, art.PERCH_W, art.PERCH_H);
  const pixels = art.perch({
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
  body.style.setProperty('--cell', art.perchCell(devicePixelRatio) + 'px');
}
addEventListener('resize', fitToScreen);
fitToScreen();

setInterval(() => {
  if (!state || !state.perched) return;
  frame++;
  if (cheer) cheer--;
  draw();
}, 350);
