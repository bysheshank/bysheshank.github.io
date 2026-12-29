(() => {
  const section = document.querySelector('.recognition');
  if (!section || !window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || entry.intersectionRatio < .25) return;
    observer.disconnect();
    const fragment = document.createDocumentFragment();
    const mobile = section.clientWidth <= 640;
    for (let i = 0; i < (mobile ? 12 : 28); i++) {
      const mote = document.createElement('span');
      mote.className = 'prize-mote';
      mote.setAttribute('aria-hidden', 'true');
      const size = .8 + Math.random() * 1.7;
      mote.style.setProperty("width", `${size}px`);
      mote.style.setProperty("height", `${size}px`);
      mote.style.setProperty("left", `${44 + Math.random()*55}%`);
      mote.style.setProperty("top", `${16 + Math.random()*(mobile ? 42 : 71)}%`);
      mote.style.setProperty("--light", `${.26+Math.random()*.54}`);
      mote.style.setProperty("--life", `${2.1+Math.random()*1.45}s`);
      mote.style.setProperty("--delay", `${Math.random()*1.25}s`);
      mote.style.setProperty("--drift", `${Math.random()*32-23}px`);
      fragment.append(mote);
    }
    section.prepend(fragment);
    section.classList.add('prize-lit');
    setTimeout(() => {
      section.querySelectorAll('.prize-mote').forEach(mote => mote.remove());
      section.classList.remove('prize-lit');
    }, 5100);
  }, {threshold:.25});
  observer.observe(section);
})();
