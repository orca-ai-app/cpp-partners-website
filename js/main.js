/**
 * Company Planning Partners — Main JS
 * Vanilla JS, no dependencies
 */

'use strict';

/* ============================================================
   NAVIGATION: scroll state
============================================================ */
(function initNav() {
  const nav = document.getElementById('site-nav');
  if (!nav) return;

  let ticking = false;

  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(() => {
        nav.classList.toggle('is-scrolled', window.scrollY > 40);
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load
}());


/* ============================================================
   MOBILE MENU
============================================================ */
(function initMobileMenu() {
  const hamburger = document.getElementById('nav-hamburger');
  const menu = document.getElementById('mobile-menu');
  if (!hamburger || !menu) return;

  let isOpen = false;

  function open() {
    isOpen = true;
    hamburger.classList.add('is-open');
    hamburger.setAttribute('aria-expanded', 'true');
    hamburger.setAttribute('aria-label', 'Close menu');
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    menu.style.display = 'block';
  }

  function close() {
    isOpen = false;
    hamburger.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'Open menu');
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    // Wait for transition before hiding
    menu.addEventListener('transitionend', () => {
      if (!isOpen) menu.style.display = '';
    }, { once: true });
  }

  hamburger.addEventListener('click', () => {
    if (isOpen) close(); else open();
  });

  // Close when a mobile link is clicked
  menu.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', close);
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (isOpen && !menu.contains(e.target) && !hamburger.contains(e.target)) {
      close();
    }
  });
}());


/* ============================================================
   SMOOTH SCROLL (accounts for fixed nav)
============================================================ */
(function initSmoothScroll() {
  const navHeight = () => {
    const nav = document.getElementById('site-nav');
    return nav ? nav.offsetHeight : 80;
  };

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight() - 16;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}());


/* ============================================================
   SCROLL ANIMATIONS (IntersectionObserver)
============================================================ */
(function initScrollAnimations() {
  if (!('IntersectionObserver' in window)) {
    // Fallback: show everything
    document.querySelectorAll('.animate-up').forEach(el => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.animate-up').forEach(el => observer.observe(el));
}());


/* ============================================================
   ANIMATED NUMBER COUNTERS
============================================================ */
(function initCounters() {
  const counters = document.querySelectorAll('.metric-number[data-target]');
  if (!counters.length) return;

  const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
  const duration = 1600;

  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || '';
    const start = performance.now();

    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOutCubic(progress);
      const current = Math.round(eased * target);
      el.textContent = current + suffix;
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = target + suffix;
      }
    }

    requestAnimationFrame(tick);
  }

  if (!('IntersectionObserver' in window)) {
    counters.forEach(animateCounter);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach(el => observer.observe(el));
}());


/* ============================================================
   MODALS
============================================================ */
(function initModals() {
  let activeModal = null;
  let previousFocus = null;

  // Focusable elements within a modal
  const focusableSelectors = [
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    'a[href]',
    '[tabindex]:not([tabindex="-1"])'
  ].join(', ');

  function openModal(id) {
    const overlay = document.getElementById(id);
    if (!overlay) return;

    previousFocus = document.activeElement;
    activeModal = overlay;

    overlay.setAttribute('aria-hidden', 'false');
    overlay.classList.add('is-open');
    document.body.style.overflow = 'hidden';

    // Focus first focusable element
    const focusable = overlay.querySelectorAll(focusableSelectors);
    if (focusable.length) {
      focusable[0].focus();
    }
  }

  function closeModal(id) {
    const overlay = id ? document.getElementById(id) : activeModal;
    if (!overlay) return;

    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    activeModal = null;

    if (previousFocus) {
      previousFocus.focus();
      previousFocus = null;
    }
  }

  // Focus trap
  document.addEventListener('keydown', (e) => {
    if (!activeModal) return;

    if (e.key === 'Escape') {
      closeModal();
      return;
    }

    if (e.key === 'Tab') {
      const focusable = Array.from(activeModal.querySelectorAll(focusableSelectors));
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
  });

  // Open triggers (data-modal attribute)
  document.querySelectorAll('[data-modal]').forEach(trigger => {
    trigger.addEventListener('click', () => {
      openModal(trigger.dataset.modal);
    });
  });

  // Close buttons (data-modal-close attribute)
  document.querySelectorAll('[data-modal-close]').forEach(btn => {
    btn.addEventListener('click', () => {
      closeModal(btn.dataset.modalClose);
    });
  });

  // Close on overlay click (not on modal content)
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeModal(overlay.id);
      }
    });
  });

  // Expose for form handlers
  window.CPP = window.CPP || {};
  window.CPP.openModal = openModal;
  window.CPP.closeModal = closeModal;
}());


/* ============================================================
   FORM SUBMISSION SIMULATION
============================================================ */
(function initForms() {
  function handleFormSubmit(formId, modalId) {
    const form = document.getElementById(formId);
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      // Basic HTML5 validation
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      // Check consent
      const consent = form.querySelector('[name="consent"]');
      if (consent && !consent.checked) {
        consent.reportValidity();
        return;
      }

      const submitBtn = form.querySelector('[type="submit"]');
      if (submitBtn) {
        submitBtn.classList.add('is-loading');
        submitBtn.disabled = true;
      }

      // Simulate 1.5s network delay
      setTimeout(() => {
        const formState = document.getElementById(`${modalId}-form-state`);
        const successState = document.getElementById(`${modalId}-success-state`);

        if (formState) {
          formState.style.display = 'none';
        }
        if (successState) {
          successState.setAttribute('aria-hidden', 'false');
          // Focus success title for screen readers
          const title = successState.querySelector('.modal-success-title');
          if (title) {
            title.setAttribute('tabindex', '-1');
            title.focus();
          }
        }

        // Reset button state for if modal is re-opened
        if (submitBtn) {
          submitBtn.classList.remove('is-loading');
          submitBtn.disabled = false;
        }
      }, 1500);
    });
  }

  handleFormSubmit('form-qualify', 'modal-qualify');
  handleFormSubmit('form-contact', 'modal-contact');

  // Reset form/modal state when modal is closed
  document.querySelectorAll('[data-modal-close]').forEach(btn => {
    btn.addEventListener('click', () => {
      const modalId = btn.dataset.modalClose;
      setTimeout(() => resetModal(modalId), 400); // after close animation
    });
  });

  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        setTimeout(() => resetModal(overlay.id), 400);
      }
    });
  });

  function resetModal(modalId) {
    const formState = document.getElementById(`${modalId}-form-state`);
    const successState = document.getElementById(`${modalId}-success-state`);
    if (formState) formState.style.display = '';
    if (successState) successState.setAttribute('aria-hidden', 'true');
  }
}());


/* ============================================================
   HERO: prevent float animations from running before
   the card fade-in has completed (avoids visual jitter)
============================================================ */
(function initHeroCards() {
  // Cards pick up their float animation after the initial
  // fadeInRight animation ends, so nothing extra needed.
  // This function is a placeholder for future enhancement.
}());
