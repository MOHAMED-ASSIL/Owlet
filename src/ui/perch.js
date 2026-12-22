// The owl on the taskbar. Like the panel, it only shows the state and reports clicks.
const $ = id => document.getElementById(id);
const body = document.body;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const ICONS = { pause: 'M5.5 4v8M10.5 4v8', skipBreak: 'M4 4l6 4-6 4zM12.5 4v8', start: 'M5 3.5l7 4.5-7 4.5z', resume: 'M5 3.5l7 4.5-7 4.5z' };
const CHEER_FRAMES = 8;
let state = null;
let frame = 0;
let cheer = 0;

function draw() {
  if (!state) return;
  const c = $('owl').getContext('2d');
  c.clearRect(0, 0, art.PERCH_W, art.PERCH_H);
  const pixels = art.perch({
    mood: format.mood(state, cheer),
    time: format.clock(state.seconds),
    rounds: state.rounds,
    f: calm.matches ? 0 : frame,
    holding: art.propFor(state.subject),
    shelf: state.shelf,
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
  body.classList.toggle('shelf', state.shelf);
  const [action, label] = format.mainAction(state);
  if ($('go').title !== label) {
    $('go').title = label;
    $('go').setAttribute('aria-label', label);
    $('go').querySelector('path').setAttribute('d', ICONS[action]);
  }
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

$('go').onclick = () => owlet.act(format.mainAction(state)[0]);
$('stop').onclick = () => owlet.act('stop');
$('hide').onclick = () => { showTools(false); owlet.view('hide'); };

// The buttons appear while the mouse is anywhere on the owl.
function showTools(yes) {
  if (body.classList.contains('over') === yes) return;
  body.classList.toggle('over', yes);
  owlet.showTools(yes);
}
document.addEventListener('pointermove', () => showTools(true));
document.addEventListener('pointerdown', () => showTools(true));
document.documentElement.addEventListener('mouseleave', () => { if (!drag) showTools(false); });

// Click opens the panel, dragging moves the owl sideways.
let drag = null;
$('grab').onpointerdown = event => {
  if (event.button !== 0) return;
  drag = { from: event.screenX, moved: false };
  $('grab').setPointerCapture(event.pointerId);
  owlet.grab();
};
$('grab').onpointermove = event => {
  if (!drag) return;
  const distance = event.screenX - drag.from;
  if (Math.abs(distance) > 8) drag.moved = true;
  if (drag.moved) owlet.drag(distance);
};
$('grab').onpointerup = () => {
  const clicked = drag && !drag.moved;
  drag = null;
  if (clicked) { showTools(false); owlet.view('open'); }
};
$('grab').onpointercancel = () => { drag = null; };
