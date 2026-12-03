'use strict';

const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const isMobile = matchMedia('(max-width: 767px)');
const isTablet = matchMedia('(max-width: 1024px)');

function updateDeviceMode() {
  document.body.dataset.elementorDeviceMode = isMobile.matches
    ? 'mobile'
    : isTablet.matches ? 'tablet' : 'desktop';
}

updateDeviceMode();
isMobile.addEventListener('change', updateDeviceMode);
isTablet.addEventListener('change', updateDeviceMode);

if (/Safari\//.test(navigator.userAgent) && !/Chrom(?:e|ium)\//.test(navigator.userAgent)) {
  document.body.classList.add('e--ua-appleWebkit');
}

function bindPanel(trigger, panel, dismiss, overlay, breakpoint) {
  const update = (open) => {
    panel.classList.toggle('active', open);
    if (overlay) {
      overlay.classList.toggle('active', open);
    }
    panel.inert = !open && (!breakpoint || breakpoint.matches);
    trigger.setAttribute('aria-expanded', String(open));
  };

  update(false);
  breakpoint?.addEventListener('change', () => update(false));

  trigger.addEventListener('click', (event) => {
    event.preventDefault();
    const open = !panel.classList.contains('active');
    update(open);
    if (open) dismiss.focus();
  });

  const close = (event) => {
    event.preventDefault();
    update(false);
    trigger.focus();
  };

  dismiss.addEventListener('click', close);
  overlay?.addEventListener('click', close);
  const closeOnEscape = (event) => {
    if (event.key === 'Escape' && panel.classList.contains('active')) {
      close(event);
    }
  };
  trigger.addEventListener('keydown', closeOnEscape);
  panel.addEventListener('keydown', closeOnEscape);
  panel.addEventListener('click', (event) => {
    if (event.target.closest('a[href^="#"]:not([href="#"])')) {
      update(false);
    }
  });
}

for (const menu of document.querySelectorAll('.jkit-nav-menu')) {
  const breakpoint = menu.classList.contains('break-point-mobile') ? isMobile : isTablet;
  bindPanel(
    menu.querySelector('.jkit-hamburger-menu'),
    menu.querySelector('.jkit-menu-wrapper'),
    menu.querySelector('.jkit-close-menu'),
    menu.querySelector('.jkit-overlay'),
    breakpoint
  );

  for (const link of menu.querySelectorAll('.menu-item-has-children > a')) {
    const submenu = link.nextElementSibling;
    link.addEventListener('click', (event) => {
      event.preventDefault();
      if (breakpoint.matches) {
        submenu.classList.toggle('dropdown-open');
      }
    });
  }
}

const sidePanel = document.querySelector('.offcanvas-sidebar');
bindPanel(
  document.querySelector('.offcanvas-sidebar-button'),
  sidePanel,
  sidePanel.querySelector('.offcanvas-close-button'),
  sidePanel.querySelector('.bg-overlay')
);

document.addEventListener('click', (event) => {
  if (event.target.closest('a[aria-disabled="true"]')) {
    event.preventDefault();
  }
});

const search = document.querySelector('.jkit-search');
const searchPanel = search.querySelector('template');
search.querySelector('.jkit-search-modal').addEventListener('click', () => {
  Swal.fire({
    target: search,
    html: searchPanel.content.firstElementChild.cloneNode(true),
    showCloseButton: true,
    showConfirmButton: false,
    showClass: { popup: '', backdrop: '', icon: '' },
    hideClass: { popup: '', backdrop: '', icon: '' },
    didOpen: () => Swal.getContainer().classList.add('shown')
  });
});

const videoLink = document.querySelector('.jkit-video-popup-btn');
videoLink.addEventListener('click', (event) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !window.Swal) {
    return;
  }

  const videoId = new URL(videoLink.href).searchParams.get('v');
  if (!videoId) return;

  event.preventDefault();

  const player = document.createElement('iframe');
  player.className = 'mfp-iframe';
  player.title = 'UBIKVR demo video';
  player.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(videoId)
    + '?autoplay=1&playsinline=1';
  player.allow = 'autoplay; encrypted-media; picture-in-picture';
  player.allowFullscreen = true;
  player.referrerPolicy = 'strict-origin-when-cross-origin';

  Swal.fire({
    titleText: 'UBIKVR demo video',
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

const track = document.querySelector('.testimonials-track');
tns({
  container: track,
  items: 1,
  gutter: 10,
  loop: true,
  mouseDrag: true,
  controls: false,
  navPosition: 'bottom',
  speed: prefersReducedMotion.matches ? 0 : 300
});

for (const carousel of document.querySelectorAll('.elementor-image-carousel-wrapper')) {
  new Swiper(carousel, {
    slidesPerView: 6,
    spaceBetween: 30,
    speed: 5000,
    loop: true,
    autoplay: prefersReducedMotion.matches ? false : {
      delay: 50,
      disableOnInteraction: true,
      pauseOnMouseEnter: true
    },
    breakpoints: {
      0: { slidesPerView: 2, spaceBetween: 30 },
      767: { slidesPerView: 4, spaceBetween: 30 },
      1024: { slidesPerView: 6, spaceBetween: 30 }
    }
  });
}

if (!prefersReducedMotion.matches && 'IntersectionObserver' in window) {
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

