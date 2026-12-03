'use strict';

const learningReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

for (const trigger of document.querySelectorAll('[data-open-dialog]')) {
  const dialog = document.getElementById(trigger.dataset.openDialog);
  if (dialog) {
    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      dialog.showModal();
    });
  }
}

for (const dialog of document.querySelectorAll('.learning-dialog')) {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog || event.target.closest('[data-close-dialog]')) {
      dialog.close();
    }
  });
}

const videoGalleries = document.querySelectorAll('[data-video-gallery]');
const classroomVideos = [...videoGalleries].map(gallery => gallery.querySelector('video'));

for (const gallery of videoGalleries) {
  const video = gallery.querySelector('video');
  const placeholder = gallery.querySelector('[data-video-placeholder]');
  const title = gallery.querySelector('[data-video-title]');
  const description = gallery.querySelector('[data-video-description]');
  const choices = gallery.querySelectorAll('[data-video-choice], [data-video]');
  let poster = gallery.querySelector('.video-gallery__previous-poster');
  let posterAnimation;
  let releasePoster;
  let posterTimeout;

  function clearPosterFade() {
    clearTimeout(posterTimeout);
    releasePoster = undefined;
    posterAnimation?.cancel();
    posterAnimation = undefined;
    if (poster) poster.hidden = true;
  }

  function fadePreviousPoster(thumbnail) {
    clearPosterFade();
    if (learningReducedMotion.matches || typeof video.animate !== 'function') return;

    if (!poster) {
      poster = document.createElement('img');
      poster.className = 'video-gallery__previous-poster';
      poster.alt = '';
      video.after(poster);
    }
    poster.src = video.poster;
    poster.hidden = false;

    function fade() {
      if (releasePoster !== fade) return;
      clearTimeout(posterTimeout);
      releasePoster = undefined;

      const animation = poster.animate([{opacity: 1}, {opacity: 0}], {
        duration: 280,
        easing: 'ease-out',
        fill: 'both'
      });
      posterAnimation = animation;
      animation.onfinish = () => {
        if (posterAnimation === animation) clearPosterFade();
      };
    }

    releasePoster = fade;
    posterTimeout = setTimeout(fade, 450);
    if (typeof thumbnail?.decode === 'function') thumbnail.decode().then(fade, fade);
  }

  for (const choice of choices) {
    choice.addEventListener('click', () => {
      const source = choice.dataset.video;
      if (choice.getAttribute('aria-pressed') === 'false' || (source && video.hidden)) {
        video.pause();
        if (source && !video.hidden && video.poster) {
          fadePreviousPoster(choice.querySelector('img'));
        } else {
          clearPosterFade();
        }
        if (source) {
          video.src = source;
          if (choice.dataset.poster) {
            video.poster = choice.dataset.poster;
          } else {
            video.removeAttribute('poster');
          }
        } else if (video.hasAttribute('src')) {
          video.removeAttribute('src');
          video.removeAttribute('poster');
          video.load();
        }
        video.hidden = !source;
        if (placeholder) placeholder.hidden = Boolean(source);
        video.setAttribute('aria-label', choice.dataset.title);
        title.textContent = choice.dataset.title;
        description.textContent = choice.dataset.description;
        for (const other of choices) {
          other.setAttribute('aria-pressed', String(other === choice));
        }
      }
      if (!video.hidden) {
        video.play().catch(() => {
          // The native play control remains available if the browser blocks playback.
        });
      }
    });
  }
  video.addEventListener('playing', () => releasePoster?.());
  video.addEventListener('play', () => {
    for (const other of classroomVideos) {
      if (other !== video) other.pause();
    }
  });
}

if (!learningReducedMotion.matches && 'IntersectionObserver' in window) {
  const summary = document.getElementById('overall-approach');
  const reveal = new IntersectionObserver((entries, observer) => {
    let cardIndex = 0;
    for (const entry of entries) {
      const item = entry.target;
      const isSummary = item === summary;
      if (isSummary) item.classList.toggle('is-in-view', entry.isIntersecting);
      if (!entry.isIntersecting) continue;

      if (item.classList.contains('pedagogy-card')) {
        item.style.setProperty('--learning-reveal-delay', cardIndex * 60 + 'ms');
        cardIndex += 1;
      }
      item.classList.add('is-revealed');
      if (!isSummary) observer.unobserve(item);
    }
  }, {threshold: 0.15});

  for (const region of document.querySelectorAll('.pedagogy-cards, .combined-learning')) {
    region.classList.add('learning-reveal-enabled');
    for (const item of region.querySelectorAll('[data-learning-reveal]')) {
      reveal.observe(item);
    }
  }
}

const learningTrack = document.querySelector('.learning-sequence');
if (learningTrack) {
  const steps = [...learningTrack.querySelectorAll('.learning-step')];
  const markers = steps.map(step => step.querySelector('.learning-step__number'));
  let centres;
  let currentStep = -1;
  let progressFrame = 0;

  function updateProgress() {
    progressFrame = 0;
    const readingLine = window.innerHeight * 0.54 - learningTrack.getBoundingClientRect().top;
    let nextStep = 0;
    while (nextStep + 1 < centres.length && centres[nextStep + 1] <= readingLine) {
      nextStep += 1;
    }

    if (nextStep === currentStep) return;
    currentStep = nextStep;
    const distance = centres[centres.length - 1] - centres[0];
    learningTrack.style.setProperty('--learning-progress', (centres[nextStep] - centres[0]) / Math.max(1, distance));
    for (const [index, step] of steps.entries()) {
      step.toggleAttribute('data-reached', index <= currentStep);
      if (index === currentStep) {
        step.setAttribute('aria-current', 'step');
      } else {
        step.removeAttribute('aria-current');
      }
    }
  }

  function queueProgress() {
    if (!progressFrame) progressFrame = requestAnimationFrame(updateProgress);
  }

  function measureTrack() {
    // Offset positions exclude the entrance transforms on the learning steps.
    centres = markers.map((marker, index) => steps[index].offsetTop + marker.offsetTop + marker.offsetHeight / 2);
    learningTrack.style.setProperty('--learning-track-start', centres[0] + 'px');
    learningTrack.style.setProperty('--learning-track-length', (centres[centres.length - 1] - centres[0]) + 'px');
    currentStep = -1;
    queueProgress();
  }

  measureTrack();
  learningTrack.setAttribute('data-progress-ready', '');
  window.addEventListener('scroll', queueProgress, {passive: true});
  window.addEventListener('resize', measureTrack);
  if ('ResizeObserver' in window) new ResizeObserver(measureTrack).observe(learningTrack);
}
