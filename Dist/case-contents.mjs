import {destination} from './anchor-motion.mjs';

const sidebar = document.querySelector('.article-reading aside nav');
const contents = sidebar ?? document.querySelector('.case-contents, .cf-contents');

if (contents) {
  const root = document.documentElement;
  const comparisons = !sidebar && document.getElementById('comparisons');
  const links = new Map([...contents.querySelectorAll('a')].map(link => [link.hash.slice(1), link]));
  // Include unlisted chapters as boundaries and linked subsections in reading order.
  const chapters = [...document.querySelectorAll('main [id]')].filter(item =>
    links.has(item.id) || item.matches('.cf > section, .case-content > section'));
  let current;
  let inset;
  let frame;

  if (comparisons) contents.classList.add('can-stick');

  function measure() {
    if (sidebar) {
      // Side navigation leaves the top of the article unobstructed.
      inset = Math.min(root.clientHeight * .22, 160);
      reveal(current);
    } else {
      const sticky = getComputedStyle(contents).position === 'sticky';
      root.style.scrollPaddingTop = sticky ? (contents.offsetHeight + 8) + 'px' : '';
      inset = parseFloat(getComputedStyle(root).scrollPaddingTop);
    }
    schedule();
  }

  function update() {
    frame = 0;
    const bottom = scrollY + root.clientHeight >= root.scrollHeight - 1;
    let chapter = bottom ? chapters.at(-1) :
      chapters.findLast(item => item.getBoundingClientRect().top <= inset + 1);
    if (sidebar && bottom) {
      // On tall screens several headings can share the last scroll position.
      const linked = chapters.find(item => '#' + item.id === location.hash);
      if (linked && linked.getBoundingClientRect().top >= parseFloat(getComputedStyle(root).scrollPaddingTop) - 1) {
        chapter = linked;
      }
    }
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
    reveal(next);
  }

  // Keep the current entry visible without moving the article or focus.
  function reveal(link) {
    if (!sidebar || !link || sidebar.scrollHeight <= sidebar.clientHeight) return;
    const top = link.offsetTop;
    const bottom = top + link.offsetHeight;
    if (top < sidebar.scrollTop) sidebar.scrollTop = top;
    else if (bottom > sidebar.scrollTop + sidebar.clientHeight) sidebar.scrollTop = bottom - sidebar.clientHeight;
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
