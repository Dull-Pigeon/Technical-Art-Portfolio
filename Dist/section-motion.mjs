import {destination} from './anchor-motion.mjs';

// Enhance headings only as they enter during normal reading. Content starts visible.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !reduced.matches) {
  const running = new Set();
  let lastY = scrollY;
  let lastTime = performance.now();
  let skipUntil = 0;
  function skip() {
    skipUntil = performance.now() + 160;
    for (const animation of running) animation.cancel();
  }
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (destination || performance.now() < skipUntil || reduced.matches || !target.animate ||
          target.getBoundingClientRect().top < innerHeight * .55) continue;
      const vertical = getComputedStyle(target).writingMode === 'vertical-rl';
      const animation = target.animate([
        {opacity: .35, transform: 'translateY(' + (vertical ? -7 : 7) + 'px)'},
        {opacity: 1, transform: 'none'}
      ], {duration: 360, easing: 'cubic-bezier(.22,.65,.28,1)'});
      running.add(animation);
      animation.oncancel = animation.onfinish = () => running.delete(animation);
    }
  });
  for (const title of document.querySelectorAll('.study-title a, .environment-title a, #notes-heading, #about-heading, .case-content h2, .cf h2')) {
    if (title.getBoundingClientRect().top >= innerHeight) observer.observe(title);
  }
  addEventListener('scroll', () => {
    const now = performance.now();
    if (Math.abs(scrollY - lastY) > Math.max(130, (now - lastTime) * 3)) skip();
    lastY = scrollY;
    lastTime = now;
  }, {passive:true});
  for (const event of ['hashchange','popstate','pagehide']) addEventListener(event, skip);
  document.addEventListener('click', event => {
    if (event.target.closest('a[href*="#"]')) skip();
  });
  reduced.addEventListener('change', skip);
}
