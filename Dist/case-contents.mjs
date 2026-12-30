import {destination} from './anchor-motion.mjs';

const contents = document.querySelector('.case-contents, .cf-contents');

if (contents) {
  const root = document.documentElement;
  const comparisons = document.getElementById('comparisons');
  const links = new Map([...contents.querySelectorAll('a')].map(link => [link.hash.slice(1), link]));
  // Include unlisted chapters as boundaries and linked subsections in reading order.
  const chapters = [...document.querySelectorAll('main [id]')].filter(item =>
    links.has(item.id) || item.matches('.cf > section, .case-content > section'));
  let current;
  let inset;
  let frame;

  if (comparisons) contents.classList.add('can-stick');

  function measure() {
    const sticky = getComputedStyle(contents).position === 'sticky';
    root.style.scrollPaddingTop = sticky ? (contents.offsetHeight + 8) + 'px' : '';
    inset = parseFloat(getComputedStyle(root).scrollPaddingTop);
    schedule();
  }

  function update() {
    frame = 0;
    const bottom = scrollY + root.clientHeight >= root.scrollHeight - 1;
    const chapter = bottom ? chapters.at(-1) :
      chapters.findLast(item => item.getBoundingClientRect().top <= inset + 1);
    const next = links.get(destination ?? chapter?.id);
    if (comparisons) {
      const {top, bottom} = comparisons.getBoundingClientRect();
      const middle = contents.offsetHeight / 2;
      contents.classList.toggle('over-comparisons', top <= middle && bottom > middle);
    }
    if (next === current) return;
    current?.removeAttribute('aria-current');
    next?.setAttribute('aria-current', 'location');
    current = next;
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  measure();
  // A reload can restore a pixel offset computed before the web fonts settled.
  const initial = chapters.find(item => '#' + item.id === location.hash);
  if (initial && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') {
    window.addEventListener('pageshow', async () => {
      await document.fonts.ready;
      if (location.hash === '#' + initial.id) {
        measure();
        initial.scrollIntoView({behavior: 'instant'});
      }
    }, {once: true});
  }
  window.addEventListener('resize', measure);
  for (const event of ['scroll', 'pageshow', 'hashchange', 'popstate', 'anchorarrival']) {
    window.addEventListener(event, schedule);
  }
  const sizes = new ResizeObserver(measure);
  sizes.observe(contents);
  sizes.observe(document.querySelector('main'));
}
