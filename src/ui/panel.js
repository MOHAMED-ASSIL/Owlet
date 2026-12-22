const canvas = document.getElementById('scene');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let frame = 0;

function draw() {
  const c = canvas.getContext('2d');
  for (const [x, y, color] of art.scene({ mood: 'asleep', progress: 0, rounds: 0, f: calm.matches ? 0 : frame, holding: 'book' })) {
    c.fillStyle = color;
    c.fillRect(x, y, 1, 1);
  }
}

setInterval(() => {
  if (document.hidden) return;
  frame++;
  draw();
}, 350);
draw();
