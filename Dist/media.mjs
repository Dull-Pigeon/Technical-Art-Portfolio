function enableComparison(figure) {
  const panels = figure.querySelector('.comparison-panels');
  const range = document.createElement('input');
  range.type = 'range';
  range.value = 50;
  range.setAttribute('aria-label', 'Before and after comparison');
  const rule = document.createElement('span');
  rule.className = 'comparison-rule';
  const actions = document.createElement('div');
  actions.className = 'comparison-actions';
  actions.innerHTML = '<button type="button">Before</button><button type="button">After</button>';
  const [before,after] = actions.children;
  function reveal(value) {
    range.value = value;
    panels.style.setProperty('--split', value + '%');
    rule.hidden = value === 0 || value === 100;
    before.setAttribute('aria-pressed', value === 100);
    after.setAttribute('aria-pressed', value === 0);
    const percent = range.valueAsNumber;
    range.setAttribute('aria-valuetext', `${percent}% before, ${100 - percent}% after`);
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame, destination;
  function stop() {
    cancelAnimationFrame(frame);
    frame = undefined;
  }
  function moveTo(target) {
    stop();
    const from = range.valueAsNumber;
    if (reduced.matches || from === target) return reveal(target);
    destination = target;
    const startTime = performance.now();
    function tick(time) {
      const t = Math.max(0, Math.min(1, (time - startTime) / 240));
      const position = target + (from - target) * (1 - t) ** 3;
      reveal(Number(position.toFixed(3)));
      frame = t < 1 ? requestAnimationFrame(tick) : undefined;
    }
    frame = requestAnimationFrame(tick);
  }
  reduced.addEventListener('change', () => {
    if (reduced.matches && frame !== undefined) moveTo(destination);
  });
  range.onkeydown = stop;
  range.oninput = () => { stop(); reveal(range.valueAsNumber); };
  // A finger can land on the track before the browser takes over a vertical swipe.
  let start;
  range.onpointerdown = () => { stop(); start = range.valueAsNumber; };
  range.onpointercancel = () => reveal(start);
  before.onclick = () => moveTo(100);
  after.onclick = () => moveTo(0);
  panels.append(range,rule);
  panels.after(actions);
  reveal(50);
  figure.classList.add('is-comparison');
}

document.querySelectorAll('[data-compare]').forEach(enableComparison);
