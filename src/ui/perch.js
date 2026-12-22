// The owl on the taskbar. Like the panel, it only shows the state and reports clicks.
const $ = id => document.getElementById(id);
const body = document.body;
const ICONS = { pause: 'M5.5 4v8M10.5 4v8', skipBreak: 'M4 4l6 4-6 4zM12.5 4v8', start: 'M5 3.5l7 4.5-7 4.5z', resume: 'M5 3.5l7 4.5-7 4.5z' };
let state = null;
let cheering = false;
let cheerTimer = null;

$('stage').insertAdjacentHTML('afterbegin', perchArt.scenery());
$('stage').insertAdjacentHTML('beforeend', perchArt.books(0) + perchArt.owl());

function dress() {
  const classes = [format.mood(state, cheering), art.propFor(state.subject)];
  if (state.perched) classes.push('out');
  for (const kept of ['over', 'blink']) if (body.classList.contains(kept)) classes.push(kept);
  const next = classes.join(' ');
  if (body.className !== next) body.className = next;
}

owlet.onState(next => {
  if (!state || next.rounds !== state.rounds) $('books').outerHTML = perchArt.books(next.rounds);
  if (state && next.rounds > state.rounds) {
    cheering = true;
    clearTimeout(cheerTimer);
    cheerTimer = setTimeout(() => { cheering = false; dress(); }, 2400);
  }
  state = next;
  $('time').textContent = format.clock(state.seconds);
  const [action, label] = format.mainAction(state);
  if ($('go').title !== label) {
    $('go').title = label;
    $('go').setAttribute('aria-label', label);
    $('go').querySelector('path').setAttribute('d', ICONS[action]);
  }
  dress();
});

setInterval(() => {
  if (!state || !state.perched || format.mood(state, cheering) !== 'focus') return;
  body.classList.add('blink');
  setTimeout(() => body.classList.remove('blink'), 140);
}, 5200);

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
