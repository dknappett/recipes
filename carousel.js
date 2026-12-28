const track = document.querySelector('.gallery-track');
const controls = document.querySelector('.gallery-controls');
const [previous, next] = controls.querySelectorAll('button');
const position = controls.querySelector('.gallery-position');
const count = track.children.length;

function currentIndex() {
  return Math.max(0, Math.min(count - 1, Math.round(track.scrollLeft / track.clientWidth)));
}

function updateControls() {
  if (!track.clientWidth) return;
  const index = currentIndex();
  previous.setAttribute('aria-disabled', index === 0);
  next.setAttribute('aria-disabled', index === count - 1);
  const label = `Photo ${index + 1} of ${count}`;
  if (position.textContent !== label) position.textContent = label;
}

function move(offset) {
  const index = currentIndex() + offset;
  if (index >= 0 && index < count) track.scrollTo(index * track.clientWidth, 0);
}

previous.addEventListener('click', () => move(-1));
next.addEventListener('click', () => move(1));
track.addEventListener('scroll', updateControls, { passive: true });
window.addEventListener('resize', updateControls);
updateControls();
controls.hidden = false;
