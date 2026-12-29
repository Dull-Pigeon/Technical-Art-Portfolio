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
    range.setAttribute('aria-valuetext', `${value}% before, ${100 - value}% after`);
  }
  range.oninput = () => reveal(range.valueAsNumber);
  // A finger can land on the track before the browser takes over a vertical swipe.
  let start;
  range.onpointerdown = () => { start = range.valueAsNumber; };
  range.onpointercancel = () => reveal(start);
  before.onclick = () => reveal(100);
  after.onclick = () => reveal(0);
  panels.append(range,rule);
  panels.after(actions);
  reveal(50);
  figure.classList.add('is-comparison');
}

document.querySelectorAll('[data-compare]').forEach(enableComparison);
