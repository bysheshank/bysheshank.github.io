'use strict';
(() => {
  const root = document.querySelector('#desk');
  if (!root) return;
  const one = selector => root.querySelector(selector);
  const tabs = [...root.querySelectorAll('.bench-options button')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const stage = one('.bench-stage'), slider = one('input'), action = one('.bench-action');
  const note = one('#bench-note'), label = one('label'), link = one('.journey');
  const frames = [...link.children];
  const steps = [
    [5, 'Logo sketches'], [6, 'Refined drawing'], [1, 'Final identity'], [19, 'Jewellery box']
  ];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let mode = 0, timer = 0, frame = 0;
  function hydrate(el) {
    el.querySelectorAll('[data-file]').forEach(img => {
      img.decoding = 'async';
      img.src = './' + img.dataset.file + '.webp';
      img.removeAttribute('data-file');
    });
  }
  function loadDesk() {
    stage.classList.add('loaded');
    hydrate(panels[0]);
  }
  function tilt(yaw, pitch = 14) {
    stage.style.setProperty('--yaw', yaw + 'deg');
    stage.style.setProperty('--pitch', pitch + 'deg');
    stage.style.setProperty('--sun', (38 + yaw * 3) + '%');
  }
  function stop() {
    clearInterval(timer);
    timer = 0;
    if (mode === 2) action.textContent = 'Play';
  }
  function update() {
    const v = Number(slider.value);
    let value;
    if (mode === 0) {
      value = v === 0 ? 'Centred' : Math.abs(v) + '° ' + (v < 0 ? 'left' : 'right');
      note.textContent = 'Select a piece to see the project.';
      tilt(v);
    } else if (mode === 1) {
      value = v + '% separated';
      stage.style.setProperty('--spread', v / 100);
      note.textContent = 'Three Hearts & Blue Blood · Poster layout';
      action.textContent = v >= 50 ? 'Assemble' : 'Separate';
    } else {
      const [page, caption] = steps[v];
      value = (v + 1) + ' of 4 · ' + caption;
      note.textContent = 'GK Jewellers · ' + value;
      link.href = '#project/gk-jewellers/' + page;
      link.setAttribute('aria-label', 'Open GK Jewellers · ' + caption);
      frames.forEach((img, i) => { img.hidden = i !== v; });
    }
    slider.setAttribute('aria-valuetext', value);
  }
  function select(i) {
    if (mode === i && !root.hidden) return;
    stop();
    mode = i;
    tabs.forEach((tab, j) => {
      tab.setAttribute('aria-pressed', String(j === i));
      panels[j].hidden = i !== j;
    });
    const [min, max, start, text] = [
      [-10, 10, 0, 'Tilt desk'], [0, 100, 0, 'Spacing'], [0, 3, 0, 'Stage']
    ][i];
    Object.assign(slider, {min, max, value: start});
    label.textContent = text;
    action.hidden = i === 0;
    action.textContent = 'Play';
    if (i) hydrate(panels[i]);
    update();
    if (i === 1) {
      // Establish the assembled position before separating the four print areas.
      panels[1].getBoundingClientRect();
      slider.value = 100;
      update();
    }
  }
  tabs.forEach((tab, i) => tab.addEventListener('click', () => select(i)));
  slider.addEventListener('input', () => { stop(); update(); });
  action.addEventListener('click', () => {
    if (mode === 1) {
      slider.value = Number(slider.value) >= 50 ? 0 : 100;
      update();
    } else if (mode === 2) {
      if (timer) return stop();
      if (slider.value === slider.max) { slider.value = 0; update(); }
      action.textContent = 'Pause';
      timer = setInterval(() => {
        slider.stepUp();
        update();
        if (slider.value === slider.max) stop();
      }, 1550);
    }
  });
  panels[0].addEventListener('pointermove', e => {
    if (calm.matches || e.pointerType !== 'mouse' || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const r = stage.getBoundingClientRect();
      if (!r.width || mode) return;
      tilt((e.clientX - r.left) / r.width * 14 - 7, 8 + (e.clientY - r.top) / r.height * 10);
    });
  });
  panels[0].addEventListener('pointerleave', () => {
    cancelAnimationFrame(frame); frame = 0; tilt(Number(slider.value));
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  link.addEventListener('click', stop);
  select(0);
  root.hidden = false;
  if (!('IntersectionObserver' in window)) return loadDesk();
  const preload = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) { loadDesk(); preload.disconnect(); }
  }, {rootMargin:'320px 0px'});
  preload.observe(root);
  const visible = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return stop();
    if (!root.dataset.seen && !calm.matches) {
      root.dataset.seen = 'true';
      root.classList.add('opening');
      setTimeout(() => root.classList.remove('opening'), 950);
    }
  });
  visible.observe(stage);
})();
