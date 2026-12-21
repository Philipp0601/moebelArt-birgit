(function () {
  'use strict';

  /* =========================================================================
     1. Astra Responsive Header Breakpoint Sync (<= 921px mobile, > 921px desktop)
     ========================================================================= */
  function syncHeaderBreakpoint() {
    var isMobile = window.innerWidth <= 921;
    document.body.classList.toggle('ast-header-break-point', isMobile);
    document.body.classList.toggle('ast-desktop', !isMobile);
  }
  syncHeaderBreakpoint();
  window.addEventListener('resize', syncHeaderBreakpoint, { passive: true });

  /* =========================================================================
     2. Astra Mobile Off-Canvas Drawer Menu
     ========================================================================= */
  function initMobileDrawer() {
    var drawer = document.getElementById('ast-mobile-popup') || document.querySelector('.ast-mobile-popup-drawer');
    if (!drawer) return;

    var openBtns = document.querySelectorAll('.menu-toggle, .main-header-menu-toggle');
    var closeBtn = document.getElementById('menu-toggle-close') || drawer.querySelector('.menu-toggle-close');
    var overlay = drawer.querySelector('.ast-mobile-popup-overlay');

    function openDrawer() {
      drawer.classList.add('active', 'show');
      document.documentElement.classList.add('ast-popup-nav-open');
      document.body.classList.add('ast-main-header-nav-open');
      document.body.style.overflow = 'hidden';
      openBtns.forEach(function (btn) {
        btn.setAttribute('aria-expanded', 'true');
        btn.classList.add('toggled');
      });
    }

    function closeDrawer() {
      drawer.classList.remove('active', 'show');
      document.documentElement.classList.remove('ast-popup-nav-open');
      document.body.classList.remove('ast-main-header-nav-open');
      document.body.style.overflow = '';
      openBtns.forEach(function (btn) {
        btn.setAttribute('aria-expanded', 'false');
        btn.classList.remove('toggled');
      });
    }

    openBtns.forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        if (drawer.classList.contains('active')) {
          closeDrawer();
        } else {
          openDrawer();
        }
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', function (e) {
        e.preventDefault();
        closeDrawer();
      });
    }

    if (overlay) {
      overlay.addEventListener('click', closeDrawer);
    }

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        closeDrawer();
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('active')) {
        closeDrawer();
      }
    });
  }

  /* =========================================================================
     3. Elementor Hero Background Slideshow
     ========================================================================= */
  function initBackgroundSlideshows() {
    var sections = document.querySelectorAll('section[data-settings*="background_slideshow_gallery"]');
    sections.forEach(function (section) {
      var raw = section.getAttribute('data-settings');
      if (!raw) return;
      var settings;
      try {
        settings = JSON.parse(raw);
      } catch (e) {
        return;
      }

      var gallery = settings.background_slideshow_gallery;
      if (!Array.isArray(gallery) || gallery.length === 0) return;

      var duration = Number(settings.background_slideshow_slide_duration) || 5000;
      var transitionMs = Number(settings.background_slideshow_transition_duration) || 500;

      // Remove any existing slideshow wrapper
      section.querySelectorAll('.elementor-background-slideshow, .ma-hero-slideshow').forEach(function (el) {
        el.remove();
      });

      var container = document.createElement('div');
      container.className = 'ma-hero-slideshow';
      container.setAttribute('aria-hidden', 'true');

      var slides = gallery.map(function (item, idx) {
        var slide = document.createElement('div');
        slide.className = 'ma-hero-slide' + (idx === 0 ? ' is-active' : '');
        slide.style.backgroundImage = 'url("' + item.url + '")';
        slide.style.transitionDuration = transitionMs + 'ms';
        container.appendChild(slide);
        return slide;
      });

      section.insertBefore(container, section.firstChild);

      if (slides.length > 1) {
        var current = 0;
        window.setInterval(function () {
          var next = (current + 1) % slides.length;
          slides[current].classList.remove('is-active');
          slides[next].classList.add('is-active');
          current = next;
        }, duration);
      }
    });
  }

  /* =========================================================================
     4. Scroll-Triggered FadeIn Animations (.elementor-invisible)
     ========================================================================= */
  function initScrollAnimations() {
    var items = Array.prototype.slice.call(document.querySelectorAll('.elementor-invisible'));
    if (!items.length) return;

    function reveal(el) {
      el.classList.remove('elementor-invisible');
      el.classList.add('animated', 'fadeIn');
    }

    if (!('IntersectionObserver' in window)) {
      items.forEach(reveal);
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            reveal(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -30px 0px', threshold: 0.01 }
    );

    items.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 1.05) {
        reveal(el);
      } else {
        observer.observe(el);
      }
    });

    // Safety pass on hash navigation or fast scroll
    window.addEventListener(
      'hashchange',
      function () {
        document.querySelectorAll('.elementor-invisible').forEach(function (el) {
          var rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight * 1.2 && rect.bottom > -200) {
            reveal(el);
          }
        });
      },
      { passive: true }
    );
  }

  /* =========================================================================
     5. Scroll-to-Top Button (#ast-scroll-top)
     ========================================================================= */
  function initScrollTop() {
    var btn = document.getElementById('ast-scroll-top');
    if (!btn) return;

    function updateVisibility() {
      var show = window.scrollY > 300;
      btn.classList.toggle('is-visible', show);
      btn.style.display = show ? 'block' : 'none';
    }

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });

    function scrollUp(e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    btn.addEventListener('click', scrollUp);
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        scrollUp(e);
      }
    });
  }

  /* =========================================================================
     6. Elementor-Style Gallery Lightbox
     ========================================================================= */
  function initLightbox() {
    var links = Array.prototype.slice.call(
      document.querySelectorAll('a[data-elementor-open-lightbox="yes"]')
    );
    if (!links.length) return;

    // Group links by slideshow id
    var groups = {};
    links.forEach(function (link, idx) {
      var groupId = link.getAttribute('data-elementor-lightbox-slideshow') || ('single-' + idx);
      if (!groups[groupId]) groups[groupId] = [];
      var img = link.querySelector('img');
      var fig = link.closest('figure');
      var capEl = fig ? fig.querySelector('figcaption') : null;
      var caption =
        link.getAttribute('data-elementor-lightbox-title') ||
        (capEl && capEl.textContent.trim()) ||
        (img && img.getAttribute('alt')) ||
        '';
      var item = {
        src: link.getAttribute('href'),
        caption: caption,
        link: link
      };
      var indexInGroup = groups[groupId].length;
      groups[groupId].push(item);

      link.addEventListener('click', function (e) {
        e.preventDefault();
        openLightbox(groups[groupId], indexInGroup);
      });
    });

    // Build lightbox DOM once
    var root = document.createElement('div');
    root.className = 'ma-lightbox';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'Bildansicht');
    root.innerHTML =
      '<div class="ma-lightbox__header">' +
        '<div class="ma-lightbox__counter"></div>' +
        '<div class="ma-lightbox__actions">' +
          '<button type="button" class="ma-lightbox__btn ma-lightbox__fullscreen" aria-label="Vollbild" title="Vollbild">' +
            '<svg viewBox="0 0 24 24"><path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/></svg>' +
          '</button>' +
          '<button type="button" class="ma-lightbox__btn ma-lightbox__zoom" aria-label="Zoom" title="Zoom">' +
            '<svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14zm.5-7H9v2H7v1h2v2h1v-2h2V9h-2V7z"/></svg>' +
          '</button>' +
          '<button type="button" class="ma-lightbox__btn ma-lightbox__close" aria-label="Schließen" title="Schließen">' +
            '<svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>' +
          '</button>' +
        '</div>' +
      '</div>' +
      '<button type="button" class="ma-lightbox__nav ma-lightbox__nav--prev" aria-label="Vorheriges Bild">' +
        '<svg viewBox="0 0 24 24"><path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg>' +
      '</button>' +
      '<div class="ma-lightbox__stage">' +
        '<img class="ma-lightbox__img" alt="">' +
      '</div>' +
      '<button type="button" class="ma-lightbox__nav ma-lightbox__nav--next" aria-label="Nächstes Bild">' +
        '<svg viewBox="0 0 24 24"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>' +
      '</button>' +
      '<div class="ma-lightbox__footer"><span class="ma-lightbox__caption"></span></div>';

    document.body.appendChild(root);

    var counterEl = root.querySelector('.ma-lightbox__counter');
    var imgEl = root.querySelector('.ma-lightbox__img');
    var captionEl = root.querySelector('.ma-lightbox__caption');
    var prevBtn = root.querySelector('.ma-lightbox__nav--prev');
    var nextBtn = root.querySelector('.ma-lightbox__nav--next');
    var closeBtn = root.querySelector('.ma-lightbox__close');
    var zoomBtn = root.querySelector('.ma-lightbox__zoom');
    var fsBtn = root.querySelector('.ma-lightbox__fullscreen');
    var stageEl = root.querySelector('.ma-lightbox__stage');

    var activeItems = [];
    var activeIndex = 0;

    function renderSlide() {
      var item = activeItems[activeIndex];
      if (!item) return;
      root.classList.remove('is-zoomed');
      imgEl.src = item.src;
      imgEl.alt = item.caption || '';
      captionEl.textContent = item.caption || '';
      counterEl.textContent = activeItems.length > 1 ? (activeIndex + 1) + ' / ' + activeItems.length : '';
      prevBtn.hidden = activeItems.length <= 1;
      nextBtn.hidden = activeItems.length <= 1;
    }

    function openLightbox(items, idx) {
      activeItems = items;
      activeIndex = idx;
      renderSlide();
      root.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function closeLightbox() {
      root.classList.remove('is-open', 'is-zoomed');
      document.body.style.overflow = '';
      if (document.fullscreenElement === root && document.exitFullscreen) {
        document.exitFullscreen().catch(function () {});
      }
    }

    function step(delta) {
      if (activeItems.length <= 1) return;
      activeIndex = (activeIndex + delta + activeItems.length) % activeItems.length;
      renderSlide();
    }

    prevBtn.addEventListener('click', function (e) { e.stopPropagation(); step(-1); });
    nextBtn.addEventListener('click', function (e) { e.stopPropagation(); step(1); });
    closeBtn.addEventListener('click', closeLightbox);
    zoomBtn.addEventListener('click', function () { root.classList.toggle('is-zoomed'); });
    imgEl.addEventListener('click', function (e) { e.stopPropagation(); root.classList.toggle('is-zoomed'); });
    fsBtn.addEventListener('click', function () {
      if (!document.fullscreenElement && root.requestFullscreen) {
        root.requestFullscreen().catch(function () {});
      } else if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(function () {});
      }
    });

    stageEl.addEventListener('click', function (e) {
      if (e.target === stageEl) closeLightbox();
    });

    document.addEventListener('keydown', function (e) {
      if (!root.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
    });

    // Touch swipe support
    var touchStartX = 0;
    stageEl.addEventListener('touchstart', function (e) {
      if (e.touches.length === 1) touchStartX = e.touches[0].clientX;
    }, { passive: true });
    stageEl.addEventListener('touchend', function (e) {
      if (e.changedTouches.length === 1) {
        var dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 50) step(dx > 0 ? -1 : 1);
      }
    }, { passive: true });
  }

  /* =========================================================================
     7. Contact Form (/kontakt) Client-Side Validation & Mailto Handoff
     ========================================================================= */
  function initContactForm() {
    var form = document.getElementById('wpforms-form-11');
    if (!form) return;

    var statusEl = document.createElement('div');
    statusEl.className = 'ma-form-status';
    statusEl.style.display = 'none';
    form.appendChild(statusEl);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameInput = document.getElementById('wpforms-11-field_0');
      var emailInput = document.getElementById('wpforms-11-field_1');
      var msgInput = document.getElementById('wpforms-11-field_2');

      var name = nameInput ? nameInput.value.trim() : '';
      var email = emailInput ? emailInput.value.trim() : '';
      var message = msgInput ? msgInput.value.trim() : '';

      if (!name || !email || !message) {
        statusEl.className = 'ma-form-status ma-form-status--error';
        statusEl.textContent = 'Bitte fülle alle Pflichtfelder (Name, Email und Nachricht) aus.';
        statusEl.style.display = 'block';
        return;
      }

      var subject = encodeURIComponent('Kontaktanfrage über MoebelART Birgit Horn – ' + name);
      var body = encodeURIComponent(
        'Name: ' + name + '\n' +
        'E-Mail: ' + email + '\n\n' +
        'Nachricht:\n' + message
      );
      var mailtoHref = 'mailto:mb-horn@t-online.de?subject=' + subject + '&body=' + body;

      statusEl.className = 'ma-form-status ma-form-status--success';
      statusEl.innerHTML =
        'Vielen Dank für deine Nachricht, ' +
        name.replace(/[<>&"]/g, '') +
        '! Dein E-Mail-Programm sollte sich öffnen. Falls nicht, klicke bitte hier: ' +
        '<a href="' + mailtoHref + '">E-Mail direkt an Birgit Horn senden</a>.';
      statusEl.style.display = 'block';

      window.location.href = mailtoHref;
    });
  }

  /* =========================================================================
     Initialize All Modules on DOM Ready
     ========================================================================= */
  function init() {
    syncHeaderBreakpoint();
    initMobileDrawer();
    initBackgroundSlideshows();
    initScrollAnimations();
    initScrollTop();
    initLightbox();
    initContactForm();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
