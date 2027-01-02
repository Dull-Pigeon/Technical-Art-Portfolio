// The relief already contains the earlier sea. Only the intervening contours
// need an overlay. Group pixels once so a frame never scans the whole island.
async function waterLayer(canvas, image, relief) {
  const width = canvas.width = relief.naturalWidth;
  const height = canvas.height = relief.naturalHeight;
  const ctx = canvas.getContext('2d', {willReadFrequently:true});
  // Decode outside the playback loop. Yield between the two large reads
  // while the reader can already see the earlier coastline underneath.
  const mask = await createImageBitmap(image);
  canvas.hidden = true;
  ctx.drawImage(mask, 0, 0);
  mask.close();
  const codes = ctx.getImageData(0, 0, width, height).data;
  // Composite at source resolution so downsizing cannot leave a pale seam
  // between the old land edge and the water covering it.
  const counts = new Uint32Array(256);
  for (let i = 0; i < codes.length; i += 4) counts[codes[i]]++;
  // The two extremes are permanent water and permanent land.
  counts[0] = counts[255] = 0;
  const rows = Array.from(counts, count => new Uint32Array(count));
  for (let i = 0; i < codes.length/4; i++) {
    const code = codes[4*i];
    if (code && code !== 255) rows[code][--counts[code]] = i;
  }
  const bands = rows.filter(row => row.length);
  if (!bands.length) throw new Error('Empty coastline data');
  await new Promise(resolve => setTimeout(resolve, 0));
  const terrain = await createImageBitmap(relief);
  ctx.drawImage(terrain, 0, 0);
  terrain.close();
  const frame = ctx.getImageData(0, 0, width, height);
  const pixels = new Uint32Array(frame.data.buffer);
  const land = bands.map(row => row.map(index => pixels[index]));
  canvas.hidden = false;
  const color = new Uint8ClampedArray(4);
  const packed = new Uint32Array(color.buffer);
  let previous = 0;
  return position => {
    const level = position * bands.length;
    if (level === previous) return;
    const limit = Math.ceil(Math.max(level, previous));
    for (let i = 0; i < limit; i++) {
      // Interpolate only the water's edge as the next contour fills.
      const depth = Math.min(1, Math.max(0, (level - i - 1) / (bands.length * .72)));
      color[0] = 135 - 100 * depth;
      color[1] = 213 - 95 * depth;
      color[2] = 212 - 64 * depth;
      color[3] = 255;
      const row = bands[i], value = packed[0];
      const fill = level - i;
      if (fill >= 1) {
        for (let j = 0; j < row.length; j++) pixels[row[j]] = value;
      } else if (fill <= 0) {
        for (let j = 0; j < row.length; j++) pixels[row[j]] = land[i][j];
      } else {
        const source = new Uint8ClampedArray(land[i].buffer);
        const data = frame.data;
        for (let j = 0; j < row.length; j++) {
          for (let c = 0; c < 3; c++) {
            data[4*row[j]+c] = source[4*j+c]*(1-fill) + color[c]*fill;
          }
        }
      }
    }
    ctx.putImageData(frame, 0, 0);
    previous = level;
  };
}

function controls(figure, draw) {
  const play = figure.querySelector('.coast-play');
  const [earlier,present] = figure.querySelectorAll('.coast-scrub button');
  const slider = figure.querySelector('input');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let request, playing = false, lastTime, startPosition;

  function updateButton() {
    const label = playing ? 'Pause' : slider.valueAsNumber === 1 ? 'Replay' : 'Play';
    play.dataset.state = label.toLowerCase();
    play.querySelector('span').textContent = label;
    play.setAttribute('aria-label', label + ' coastline change');
  }
  function render() {
    const value = slider.valueAsNumber;
    draw(value);
    slider.style.setProperty('--position', value * 100 + '%');
    const description = value === 0 ? earlier.textContent : value === 1 ? present.textContent :
      value < .33 ? 'Water entering the river mouths' :
      value < .67 ? 'Water spreading along the valleys' : 'Water surrounding the headlands';
    if (slider.getAttribute('aria-valuetext') !== description) slider.setAttribute('aria-valuetext', description);
  }
  function pause() {
    if (!playing) return;
    cancelAnimationFrame(request);
    playing = false;
    updateButton();
  }
  function tick(time) {
    const delta = Math.max(0, time - lastTime);
    lastTime = time;
    slider.value = Math.min(1, slider.valueAsNumber + delta / 10000);
    render();
    if (slider.valueAsNumber === 1) pause();
    else request = requestAnimationFrame(tick);
  }
  function seek(value) {
    pause();
    slider.value = value;
    render();
    updateButton();
  }
  play.onclick = () => {
    if (playing) return pause();
    if (slider.valueAsNumber === 1) seek(0);
    playing = true;
    updateButton();
    lastTime = performance.now();
    request = requestAnimationFrame(tick);
  };
  earlier.onclick = () => seek(0);
  present.onclick = () => seek(1);
  slider.oninput = () => seek(slider.valueAsNumber);
  slider.onpointerdown = () => {
    pause();
    startPosition = slider.value;
  };
  slider.onpointercancel = () => seek(startPosition);
  slider.onkeydown = event => {
    if (event.key.startsWith('Arrow') || ['Home','End','PageUp','PageDown'].includes(event.key)) pause();
  };
  // Motion is always opt-in. A change of preference or leaving the page
  // pauses in place, without disabling the manual controls or restarting.
  reduced.addEventListener('change', pause);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  window.addEventListener('pagehide', pause);
  new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) pause(); }).observe(figure);
  for (const control of [play, earlier, slider, present]) control.disabled = false;
  updateButton();
}

export function enhance(figure, fallback) {
  const relief = figure.querySelector('img');
  const canvas = figure.querySelector('canvas');
  const observer = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    try {
      const bands = new Image();
      bands.src = canvas.dataset.src;
      relief.loading = 'eager';
      await Promise.all([relief.decode(),bands.decode()]);
      if (bands.naturalWidth !== relief.naturalWidth || bands.naturalHeight !== relief.naturalHeight) {
        throw new Error('Map dimensions differ');
      }
      controls(figure, await waterLayer(canvas, bands, relief));
    } catch {
      figure.replaceWith(fallback);
    }
  }, {rootMargin:'800px'});
  observer.observe(figure);
}
