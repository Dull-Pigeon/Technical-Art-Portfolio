// Track the four homepage destinations independently of entrance motion.
const destinations = Array.from(document.querySelectorAll('header nav a'), link => ({
  link, section: document.getElementById(link.hash.slice(1))
}));
let current = document.querySelector('header nav [aria-current]');
function updateLocation() {
  const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
  // Short sections can share the last scroll position. Honour the requested anchor there.
  const target = atEnd && destinations.find(({link, section}) =>
    link.hash === location.hash && section.getBoundingClientRect().top >= -1);
  const visible = destinations.findLast(({section}) => section.getBoundingClientRect().top <= innerHeight / 2);
  const next = (target || (atEnd ? destinations.at(-1) : visible) || destinations[0]).link;
  if (next === current) return;
  current?.removeAttribute('aria-current');
  next.setAttribute('aria-current', 'location');
  current = next;
}
for (const event of ['pageshow', 'hashchange', 'scroll', 'resize']) {
  window.addEventListener(event, updateLocation, {passive: true});
}
updateLocation();

const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (!motion.matches && typeof IntersectionObserver === 'function') {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (!motion.matches && !entry.target.matches(':focus-within')) {
        entry.target.classList.add('is-revealed');
      }
    }
  }, { rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.featured, .future-preview, .home-notes').forEach(section => {
    observer.observe(section);
  });
}
