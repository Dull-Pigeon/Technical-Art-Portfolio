import {destination} from './anchor-motion.mjs';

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
  const requested = destinations.find(({section}) => section.id === destination);
  const next = (requested || target || (atEnd ? destinations.at(-1) : visible) || destinations[0]).link;
  if (next === current) return;
  current?.removeAttribute('aria-current');
  next.setAttribute('aria-current', 'location');
  current = next;
}
for (const event of ['pageshow', 'hashchange', 'scroll', 'resize', 'anchorarrival']) {
  window.addEventListener(event, updateLocation, {passive: true});
}
updateLocation();
