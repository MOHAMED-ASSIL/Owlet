// The owl on the taskbar. Like the panel, it only shows the state and reports clicks.
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const BELOW = 24; // drawn pixels to sink before the owl is out of sight
const ICONS = { pause: 'M5.5 4v8M10.5 4v8', skipBreak: 'M4 4l6 4-6 4zM12.5 4v8', start: 'M5 3.5l7 4.5-7 4.5z', resume: 'M5 3.5l7 4.5-7 4.5z' };
let state = null;
let frame = 0;
let cheer = 0;
let sink = BELOW;

function draw() {
  if (!state) return;
  const c = $('owl').getContext('2d');
  c.clearRect(0, 0, art.PERCH_W, art.PERCH_H);
  if (sink >= BELOW) return;
  const pixels = art.perch({
    mood: format.mood(state, cheer),
    time: format.clock(state.seconds),
    rounds: state.rounds,
    f: calm.matches ? 0 : frame,
    holding: art.propFor(state.subject),
    sink,
    shelf: state.shelf,
  });
  for (const [x, y, color] of pixels) {
    c.fillStyle = color;
    c.fillRect(x, y, 1, 1);
  }
}

owlet.onState(next => {
  if (state && next.rounds > state.rounds) cheer = 8;
  state = next;
  document.body.classList.toggle('shelf', state.shelf);
  const [action, label] = format.mainAction(state);
  $('go').title = label;
  $('go').setAttribute('aria-label', label);
  $('go').querySelector('path').setAttribute('d', ICONS[action]);
  draw();
});

function fitToScreen() {
  document.body.style.setProperty('--cell', art.perchCell(devicePixelRatio) + 'px');
}
addEventListener('resize', fitToScreen);
fitToScreen();

setInterval(() => {
  frame++;
  if (cheer) cheer--;
  draw();
}, 350);

// Climb out or sink back in.
setInterval(() => {
  const goal = state && state.perched ? 0 : BELOW;
  if (sink === goal) return;
  sink = calm.matches ? goal : sink + Math.sign(goal - sink) * 2;
  draw();
}, 40);

$('go').onclick = () => owlet.act(format.mainAction(state)[0]);
$('stop').onclick = () => owlet.act('stop');
$('hide').onclick = () => { setOver(false); owlet.view('hide'); };

// The window lets clicks through to whatever is behind it, except while the mouse is on the owl.
let over = false;
let drag = null;
function setOver(yes) {
  if (over === yes) return;
  over = yes;
  $('mini').classList.toggle('over', yes);
  owlet.setClickable(yes);
}
document.addEventListener('mousemove', event => { if (!drag) setOver(Boolean(event.target.closest && event.target.closest('#mini'))); });
document.documentElement.addEventListener('mouseleave', () => { if (!drag) setOver(false); });

// Click opens the panel, dragging moves the owl sideways.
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
  if (clicked) { setOver(false); owlet.view('open'); }
};
$('grab').onpointercancel = () => { drag = null; };
