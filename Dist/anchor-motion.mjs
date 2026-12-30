// Native fragment navigation owns focus and history.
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
  // Defer the browser's fragment scroll so it cannot snap to the end before
  // the first frame. The first instant scroll takes over from native smoothing.
  root.style.scrollBehavior = 'smooth';
  restore = () => { root.style.scrollBehavior = previous; };
  frame = requestAnimationFrame(now => {
    restore();
    restore = undefined;
    const target = document.getElementById(destination);
    if (!target || location.hash !== link.hash) return finish();
    const inset = (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) +
      (parseFloat(getComputedStyle(target).scrollMarginTop) || 0);
    function endpoint() {
      // Evidence above the target can still be opening while the reader moves on.
      const top = scrollY + target.getBoundingClientRect().top - inset;
      return Math.max(0, Math.min(top, root.scrollHeight - root.clientHeight));
    }
    const distance = Math.abs(endpoint() - start);
    if (distance < 3) return finish();
    const duration = Math.min(900, 300 + 180 * Math.sqrt(distance / innerHeight));
    let previousTime = now;
    let progress = 0;
    function step(time) {
      // A long decode can stall a media-heavy chapter. Spread the missed
      // distance across the remaining frames instead of jumping to catch up.
      const remaining = now + duration - previousTime;
      const elapsed = Math.min(time - previousTime, 32);
      progress = time >= now + duration ? 1 : progress + (1 - progress) * elapsed / remaining;
      previousTime = time;
      const ease = progress * progress * (3 - 2 * progress);
      scrollTo({top:start + (endpoint() - start) * ease, behavior:'instant'});
      if (progress < 1) frame = requestAnimationFrame(step);
      else finish();
    }
    step(now);
  });
});
