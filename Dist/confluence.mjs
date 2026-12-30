import {initializeLocalPreview} from './home-preview.mjs';
import {destination} from './anchor-motion.mjs';

const switchDuration = 180;

// Both films are user-initiated. The existing player owns visibility, motion
// preferences, pending play requests and the accessible play/pause action.
function study(panel) {
  const root = panel.querySelector('.cf-study');
  const list = panel.querySelector('ol');
  const video = root.querySelector('video');
  const controls = root.querySelector('.cf-playback');
  const seek = controls.querySelector('input');
  const time = controls.querySelector('.cf-time');
  const toggle = controls.querySelector('[data-study-play]');
  const stages = [...list.children];
  const player = initializeLocalPreview(root, {manual:true});
  if (!player) return;

  let requested;
  let preparingFile = false;
  let active;
  let frame;
  const poster = root.querySelector('.cf-screen img');
  // The hidden panel cannot trigger native lazy loading before the first switch.
  if (panel.hidden) {
    poster.fetchPriority = 'low';
    poster.loading = 'eager';
  }
  const marker = document.createElement('i');
  marker.className = 'cf-marker';
  marker.setAttribute('aria-hidden','true');
  function mark(current) {
    const from = marker.getBoundingClientRect();
    marker.getAnimations().forEach(animation => animation.cancel());
    const target = current?.querySelector('button');
    if (!target) return marker.remove();
    target.append(marker);
    if (panel.inert || motion.matches || !marker.animate) return;
    const to = marker.getBoundingClientRect();
    const adjacent = active && Math.abs(stages.indexOf(active) - stages.indexOf(current)) === 1;
    if (adjacent && from.height && to.height && Math.abs(from.left - to.left) < 1) {
      const transform = `translateY(${from.top - to.top}px) scaleY(${from.height / to.height})`;
      marker.animate([{transform}, {transform:'none'}], {duration:switchDuration, easing:'ease-in-out'});
    } else {
      marker.animate([{opacity:0}, {opacity:1}], {duration:switchDuration, easing:'ease-out'});
    }
  }
  const clock = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2,'0');
  function indicate(t) {
    // A poster is an overview, not the first frame of either film.
    const current = video.hidden && requested === undefined ? undefined :
      stages.findLast(item => Number(item.dataset.start) <= t);
    if (current !== active) {
      active?.querySelector('button')?.setAttribute('aria-pressed','false');
      current?.querySelector('button')?.setAttribute('aria-pressed','true');
      mark(current);
      active = current;
    }
    seek.value = t;
    const stamp = clock(t) + ' / ' + clock(Number(seek.max));
    if (time.textContent !== stamp) {
      time.textContent = stamp;
      seek.setAttribute('aria-valuetext', stamp);
    }
  }

  function showFrame() {
    video.hidden = false;
    poster.hidden = true;
    indicate(requested ?? video.currentTime);
  }

  function jump(t) {
    player.pause();
    requested = t;
    indicate(t);
    if (!video.hasAttribute('src')) {
      video.preload = 'auto';
      video.src = video.dataset.src;
      video.load();
    }
    if (video.readyState >= 1) video.currentTime = t;
  }

  video.addEventListener('loadedmetadata', () => {
    seek.max = video.duration;
    if (requested !== undefined) video.currentTime = requested;
  });
  video.addEventListener('seeked', async () => {
    if (requested === undefined) return;
    // Simple static servers can return the whole MP4 but expose a zero-length
    // seek range. Retry from the same small, pinned file only if seeking failed.
    if (Math.abs(video.currentTime - requested) > 0.05) {
      if (video.src.startsWith('blob:')) return fallback();
      if (preparingFile) return;
      preparingFile = true;
      try {
        const response = await fetch(video.dataset.src);
        if (!response.ok) return fallback();
        const file = await response.blob();
        if (requested === undefined) return;
        video.src = URL.createObjectURL(file);
        video.preload = 'auto';
        video.load();
      } catch {
        fallback();
      } finally {
        preparingFile = false;
      }
      return;
    }
    showFrame();
    requested = undefined;
  });
  function follow() {
    if (video.paused || panel.inert) return;
    if (!video.seeking && requested === undefined) indicate(video.currentTime);
    frame = requestAnimationFrame(follow);
  }
  video.addEventListener('playing', () => {
    if (panel.inert) return player.pause();
    showFrame();
    cancelAnimationFrame(frame);
    follow();
  });
  video.addEventListener('pause', () => {
    cancelAnimationFrame(frame);
    indicate(requested ?? video.currentTime);
  });
  video.addEventListener('ended', () => indicate(video.duration));
  seek.oninput = () => jump(seek.valueAsNumber);
  controls.querySelector('[data-replay]').onclick = () => {
    requested = undefined;
    if (video.readyState >= 1) video.currentTime = 0;
    indicate(0);
    if (video.paused) toggle.click();
  };
  // Keep every description and still in the document for the static version.
  for (const [index,item] of stages.entries()) {
    const label = item.querySelector('strong');
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-pressed','false');
    const description = item.querySelector('p');
    description.id = panel.id + '-stage-' + index;
    button.setAttribute('aria-describedby', description.id);
    label.replaceWith(button);
    button.append(label);
    button.onclick = () => {
      jump(Number(item.dataset.hold));
      root.scrollIntoView({block:'nearest', behavior:'instant'});
    };
  }
  function fallback() {
    requested = undefined;
    player.pause();
    controls.hidden = true;
    video.hidden = true;
    poster.hidden = false;
    list.classList.remove('is-interactive');
    root.hidden = !!list.querySelector('img');
    for (const item of stages) {
      const button = item.querySelector('button');
      if (button) button.replaceWith(button.firstChild);
    }
  }
  video.addEventListener('error', fallback);
  list.classList.add('is-interactive');
  root.hidden = false;
  controls.hidden = false;
  indicate(0);
  return player;
}

// Keep the old still above the new frame. A second switch starts from the
// visible blend, even if the first fade hasn't finished yet.
function captureScreen(screen) {
  const media = screen.querySelector('img:not([hidden]), video:not([hidden])');
  if (!media || !screen.offsetWidth) return;
  if (media instanceof HTMLVideoElement && media.readyState < media.HAVE_CURRENT_DATA) return;
  const frame = document.createElement('canvas');
  frame.width = media.videoWidth || media.naturalWidth;
  frame.height = media.videoHeight || media.naturalHeight;
  if (!frame.width || !frame.height) return;
  const context = frame.getContext('2d');
  if (!context) return;
  context.drawImage(media, 0, 0);
  const previous = screen.querySelector('canvas');
  if (previous) {
    context.globalAlpha = Number(getComputedStyle(previous).opacity);
    context.drawImage(previous, 0, 0, frame.width, frame.height);
  }
  frame.setAttribute('aria-hidden','true');
  return frame;
}

async function dissolve(frame, screen) {
  screen.append(frame);
  try {
    const poster = screen.querySelector('img:not([hidden])');
    if (poster && !poster.complete) await poster.decode();
    if (frame.isConnected) {
      await frame.animate([{opacity:1},{opacity:0}], {duration:switchDuration, easing:'ease-in-out', fill:'forwards'}).finished;
    }
  } catch {
    // A failed image or interrupted animation must leave the live panel usable.
  } finally {
    frame.remove();
  }
}

const deck = document.querySelector('.cf-deck');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
if (deck) {
  const group = deck.querySelector('.cf-films');
  const clearFrame = () => deck.querySelector('.cf-screen canvas')?.remove();
  const line = document.createElement('span');
  line.className = 'cf-underline';
  line.setAttribute('aria-hidden','true');
  const stopLine = () => line.getAnimations().forEach(animation => animation.cancel());
  motion.addEventListener?.('change', () => {
    clearFrame();
    stopLine();
    deck.querySelectorAll('.cf-marker').forEach(marker => marker.getAnimations().forEach(a => a.cancel()));
  });
  // The underline belongs to the selected label. Its resting size and position
  // follow the label automatically after reflow, zoom or a font swap.
  function moveLine(button) {
    const from = line.getBoundingClientRect();
    stopLine();
    button.append(line);
    const to = line.getBoundingClientRect();
    if (motion.matches || !line.animate || !from.width || !to.width) return;
    const start = Math.abs(from.top - to.top) < 2
      ? {transform:`translateX(${from.left - to.left}px) scaleX(${from.width / to.width})`}
      : {opacity:0};
    line.animate([start,{transform:'none',opacity:1}],{duration:switchDuration,easing:'ease-out'});
  }
  const films = [...group.querySelectorAll('button')].map(button => {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    button.setAttribute('aria-pressed', String(!panel.hidden));
    return {button, panel, player:study(panel), screen:panel.querySelector('.cf-screen')};
  });
  let active = films.find(film => !film.panel.hidden);
  if (films.every(film => film.player)) {
    active.button.append(line);
    for (const {panel} of films) {
      panel.inert = panel.hidden;
      panel.hidden = false;
    }
    group.hidden = false;
  }
  for (const film of films) {
    film.button.onclick = () => {
      if (film === active) return;
      active.player.pause();
      active.panel.querySelector('.cf-marker')?.getAnimations().forEach(a => a.cancel());
      const frame = !motion.matches && film.screen.animate && captureScreen(active.screen);
      clearFrame();
      active.panel.inert = true;
      active.button.setAttribute('aria-pressed','false');
      film.panel.inert = false;
      film.button.setAttribute('aria-pressed','true');
      active = film;
      moveLine(film.button);
      if (frame && film.screen.offsetWidth) dissolve(frame, film.screen);
    };
  }
}

// Keep the article usable until the visitor approaches the interactive figure.
const slot = document.querySelector('[data-building-study]');
if (slot && 'IntersectionObserver' in window) {
  // Recheck proximity after travel. Passing a large editor should neither
  // initialize WebGL nor replace the still while the viewport is moving.
  function waitForArrival() {
    if (!destination) return false;
    window.addEventListener('anchorarrival', () => nearby.observe(slot), {once:true});
    return true;
  }
  const nearby = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting) return;
    nearby.disconnect();
    if (waitForArrival()) return;
    try {
      const {mount} = await import('./assets/configurator/editor.mjs');
      if (waitForArrival()) return;
      await mount(slot);
      const summary = slot.querySelector('.cf-original > summary');
      summary.insertAdjacentHTML('beforeend', '<span class="disclosure-marker" aria-hidden="true"></span>');
    } catch {
      slot.querySelector('[data-workspace]').hidden = true;
      slot.querySelector('.demo-caption').hidden = true;
      slot.querySelector('[data-fallback]').hidden = false;
      const details = slot.querySelector('.cf-original');
      if (details) details.open = true;
    }
  }, {rootMargin: '420px 0px'});
  nearby.observe(slot);
}
