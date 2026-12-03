'use strict';

(() => {
  const stage = document.querySelector('[data-hero-slideshow] .hero-slideshow__stage');
  if (!stage) return;

  const slides = [...stage.querySelectorAll('.hero-slideshow__image')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const unavailable = new Set();
  const interval = 3000;

  let current = 0;
  let onScreen = !('IntersectionObserver' in window);
  let timer;

  function canRotate() {
    return onScreen && !document.hidden && !reducedMotion.matches;
  }

  function schedule() {
    clearTimeout(timer);
    if (!canRotate()) return;

    let next = (current + 1) % slides.length;
    while (next !== current && unavailable.has(next)) {
      next = (next + 1) % slides.length;
    }
    if (next !== current) {
      timer = setTimeout(() => void advance(next), interval);
    }
  }

  function settle() {
    stage.dataset.currentSlide = slides[current].dataset.slide;
    for (const [index, slide] of slides.entries()) {
      slide.classList.remove('is-entering', 'is-leaving');
      slide.classList.toggle('is-current', index === current);
      slide.hidden = index !== current;
    }
  }

  async function advance(next) {
    const incoming = slides[next];
    try {
      await incoming.decode();
    } catch {
      unavailable.add(next);
      schedule();
      return;
    }
    if (!canRotate()) return;

    const outgoing = slides[current];
    current = next;
    settle();
    outgoing.hidden = false;
    outgoing.classList.add('is-leaving');
    incoming.classList.add('is-entering');
    schedule();
  }

  stage.addEventListener('animationend', (event) => {
    if (event.animationName === 'hero-slideshow-leave' && event.target !== slides[current]) {
      event.target.hidden = true;
      event.target.classList.remove('is-leaving');
    }
    if (event.animationName === 'hero-slideshow-enter') {
      event.target.classList.remove('is-entering');
    }
  });

  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) settle();
    schedule();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      schedule();
    }, {threshold: 0.2}).observe(stage);
  }

  schedule();
})();

