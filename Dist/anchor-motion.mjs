// Native fragment navigation resolves the destination, focus and history.
// Limit the visible approach on long jumps through media-heavy chapters.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export let destination;
let frame, restore;

function finish() {
  cancelAnimationFrame(frame);
  restore?.();
  restore = undefined;
  if (destination) {
    destination = undefined;
    window.dispatchEvent(new Event('anchorarrival'));
  }
}
for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'resize', 'pagehide']) {
  window.addEventListener(event, finish, {passive:true});
}
window.addEventListener('popstate', () => {
  if (destination && location.hash !== '#' + destination) finish();
});
reduced.addEventListener('change', () => {
  const target = destination && document.getElementById(destination);
  finish();
  if (target) target.scrollIntoView({behavior:'instant'});
});

document.addEventListener('click', event => {
  const link = event.target.closest('nav a, footer a[href="#top"]');
  if (!link || !link.hash || reduced.matches || event.defaultPrevented ||
      event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
      link.origin !== location.origin || link.pathname !== location.pathname ||
      link.search !== location.search || !document.getElementById(link.hash.slice(1))) return;

  finish();
  destination = link.hash.slice(1);
  const start = scrollY;
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  restore = () => { root.style.scrollBehavior = previous; };
  frame = requestAnimationFrame(now => {
    restore();
    restore = undefined;
    const target = document.getElementById(destination);
    const distance = scrollY - start;
    if (!target || location.hash !== link.hash || Math.abs(distance) < 3) return finish();
    const inset = (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) +
      (parseFloat(getComputedStyle(target).scrollMarginTop) || 0);
    const travel = Math.sign(distance) * Math.min(Math.abs(distance), innerHeight * .28);
    const duration = destination === 'top' ? 580 : 480;
    function step(time) {
      const progress = Math.min(1, (time - now) / duration);
      const ease = progress * progress * (3 - 2 * progress);
      // Evidence above the target can still be opening while the reader moves on.
      const top = scrollY + target.getBoundingClientRect().top - inset;
      const end = Math.max(0, Math.min(top, root.scrollHeight - root.clientHeight));
      scrollTo({top:end - travel * (1 - ease), behavior:'instant'});
      if (progress < 1) frame = requestAnimationFrame(step);
      else finish();
    }
    step(now);
  });
});
