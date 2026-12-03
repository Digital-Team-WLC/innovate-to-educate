'use strict';

if (/Safari\//.test(navigator.userAgent) && !/Chrom(?:e|ium)\//.test(navigator.userAgent)) {
  document.body.classList.add('e--ua-appleWebkit');
}

const videoLink = document.querySelector('.jkit-video-popup-btn');

videoLink?.addEventListener('click', (event) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !window.Swal) {
    return;
  }

  const videoId = new URL(videoLink.href).searchParams.get('v');
  if (!videoId) return;

  event.preventDefault();

  const player = document.createElement('iframe');
  player.className = 'mfp-iframe';
  player.title = 'Innovate to Educate demo video';
  player.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(videoId)
    + '?autoplay=1&playsinline=1';
  player.allow = 'autoplay; encrypted-media; picture-in-picture';
  player.allowFullscreen = true;
  player.referrerPolicy = 'strict-origin-when-cross-origin';

  Swal.fire({
    titleText: 'Innovate to Educate demo video',
    html: player,
    padding: 0,
    showCloseButton: true,
    showConfirmButton: false,
    customClass: {
      container: 'jkit-swal-container jkit-video-button-popup-container',
      popup: 'jkit-swal-popup type-youtube',
      title: 'screen-reader-text',
      closeButton: 'jkit-swal-closeButton',
      htmlContainer: 'jkit-swal-htmlContainer'
    },
    showClass: { backdrop: 'swal2-noanimation', popup: '', icon: '' },
    hideClass: { popup: '' }
  });
});

if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const reveal = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      const element = entry.target;
      element.classList.add('animated', element.dataset.animation);
      observer.unobserve(element);
    }
  });

  for (const element of document.querySelectorAll('[data-animation]')) {
    element.style.animationDelay = (element.dataset.animationDelay ?? 0) + 'ms';
    reveal.observe(element);
  }
}

