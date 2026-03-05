/* ===================================================
   CIBIRIX — Digital Marketing Services
   script.js
   =================================================== */

'use strict';

/* ─── Utility helpers ───────────────────────────────── */

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
const isPhone = (v) => /^[\d\s\-\+\(\)]{7,}$/.test(v.trim());

const showError = (inputEl, errEl, msg) => {
  errEl.textContent = msg;
  inputEl.classList.add('has-error');
  inputEl.setAttribute('aria-invalid', 'true');
};

const clearError = (inputEl, errEl) => {
  errEl.textContent = '';
  inputEl.classList.remove('has-error');
  inputEl.removeAttribute('aria-invalid');
};

/* ─── Sticky Navigation ─────────────────────────────── */
const initStickyNav = () => {
  const header = $('#site-header');
  if (!header) return;

  const handleScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 10);
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
};

/* ─── Mobile Navigation Hamburger ───────────────────── */
const initMobileNav = () => {
  const hamburger = $('#nav-hamburger');
  const navLinks = $('#nav-links');
  if (!hamburger || !navLinks) return;

  const toggleNav = () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  };

  hamburger.addEventListener('click', toggleNav);

  // Close on link click
  $$('.nav-link', navLinks).forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    }
  });
};

/* ─── Smooth Scroll ──────────────────────────────────── */
const initSmoothScroll = () => {
  $$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#' || href === '#!') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const navHeight = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--nav-h'),
        10
      ) || 72;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 16;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
};

/* ─── Entry Popup Modal ──────────────────────────────── */
const initPopup = () => {
  const SESSION_KEY = 'cibirix_popup_seen';
  const overlay = $('#popup-overlay');
  const closeBtn = $('#popup-close');
  if (!overlay) return;

  // Show only once per session
  if (sessionStorage.getItem(SESSION_KEY)) return;

  const openPopup = () => {
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
    // Focus the close button for accessibility
    closeBtn && setTimeout(() => closeBtn.focus(), 100);
    sessionStorage.setItem(SESSION_KEY, '1');
  };

  const closePopup = () => {
    overlay.hidden = true;
    document.body.style.overflow = '';
  };

  // Show after 3 seconds
  setTimeout(openPopup, 3000);

  // Close on button click
  closeBtn && closeBtn.addEventListener('click', closePopup);

  // Close on overlay (background) click
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closePopup();
  });

  // Close on ESC key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.hidden) closePopup();
  });

  // Trap focus inside modal when open
  overlay.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || overlay.hidden) return;
    const focusable = $$('button, input, select, textarea, a[href]', overlay).filter(
      (el) => !el.disabled && !el.hidden && getComputedStyle(el).display !== 'none'
    );
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  // Popup form validation & submit
  const popupForm = $('#popup-form');
  if (popupForm) {
    popupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const isValid = validatePopupForm();
      if (!isValid) return;

      const successEl = $('#popup-success');
      const submitBtn = popupForm.querySelector('[type="submit"]');

      if (submitBtn) {
        submitBtn.textContent = 'Submitting...';
        submitBtn.disabled = true;
      }

      // Simulate async submission
      setTimeout(() => {
        popupForm.querySelectorAll('input, select, textarea').forEach((el) => {
          el.style.display = 'none';
        });
        if (submitBtn) submitBtn.style.display = 'none';
        if (successEl) successEl.hidden = false;
        setTimeout(closePopup, 3500);
      }, 800);
    });

    // Live validation on blur
    ['popup-name', 'popup-email', 'popup-phone'].forEach((id) => {
      const input = $(`#${id}`);
      if (!input) return;
      input.addEventListener('blur', () => validatePopupField(id));
    });
  }
};

const validatePopupField = (id) => {
  const input = $(`#${id}`);
  const errEl = $(`#${id}-error`);
  if (!input || !errEl) return true;

  const val = input.value.trim();
  clearError(input, errEl);

  if (id === 'popup-name') {
    if (!val) { showError(input, errEl, 'Full name is required.'); return false; }
    if (val.length < 2) { showError(input, errEl, 'Name must be at least 2 characters.'); return false; }
  }
  if (id === 'popup-email') {
    if (!val) { showError(input, errEl, 'Email address is required.'); return false; }
    if (!isEmail(val)) { showError(input, errEl, 'Please enter a valid email.'); return false; }
  }
  if (id === 'popup-phone') {
    if (!val) { showError(input, errEl, 'Phone number is required.'); return false; }
    if (!isPhone(val)) { showError(input, errEl, 'Please enter a valid phone number.'); return false; }
  }
  return true;
};

const validatePopupForm = () => {
  const checks = ['popup-name', 'popup-email', 'popup-phone'];
  return checks.every((id) => validatePopupField(id));
};

/* ─── Testimonials Carousel ─────────────────────────── */
const initCarousel = () => {
  const track = $('#carousel-track');
  const prevBtn = $('#carousel-prev');
  const nextBtn = $('#carousel-next');
  const dots = $$('.cdot');
  const slides = $$('.testimonial-card', track);

  if (!track || !slides.length) return;

  let current = 0;
  let autoTimer = null;

  const goTo = (idx) => {
    current = (idx + slides.length) % slides.length;
    track.style.transform = `translateX(-${current * 100}%)`;

    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === current);
      dot.setAttribute('aria-selected', String(i === current));
    });
  };

  const next = () => goTo(current + 1);
  const prev = () => goTo(current - 1);

  const startAuto = () => {
    clearInterval(autoTimer);
    autoTimer = setInterval(next, 6000);
  };

  const stopAuto = () => clearInterval(autoTimer);

  prevBtn && prevBtn.addEventListener('click', () => { prev(); startAuto(); });
  nextBtn && nextBtn.addEventListener('click', () => { next(); startAuto(); });

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = parseInt(dot.getAttribute('data-idx'), 10);
      goTo(idx);
      startAuto();
    });
  });

  // Keyboard navigation
  track.closest('.carousel-wrapper')?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { prev(); startAuto(); }
    if (e.key === 'ArrowRight') { next(); startAuto(); }
  });

  // Pause on hover
  track.closest('.carousel-wrapper')?.addEventListener('mouseenter', stopAuto);
  track.closest('.carousel-wrapper')?.addEventListener('mouseleave', startAuto);

  // Touch/swipe support
  let touchStartX = 0;
  let touchEndX = 0;
  track.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });
  track.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 50) {
      diff > 0 ? next() : prev();
      startAuto();
    }
  }, { passive: true });

  goTo(0);
  startAuto();
};

/* ─── FAQ Accordion ──────────────────────────────────── */
const initFaqAccordion = () => {
  const faqItems = $$('.faq-item');

  faqItems.forEach((item) => {
    const btn = item.querySelector('.faq-q');
    const answer = item.querySelector('.faq-a');
    if (!btn || !answer) return;

    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      // Close all others
      faqItems.forEach((otherItem) => {
        if (otherItem !== item) {
          otherItem.classList.remove('open');
          const otherBtn = otherItem.querySelector('.faq-q');
          const otherAnswer = otherItem.querySelector('.faq-a');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          if (otherAnswer) {
            otherAnswer.hidden = true;
            otherAnswer.style.maxHeight = null;
          }
        }
      });

      // Toggle current
      item.classList.toggle('open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));

      if (!isOpen) {
        answer.hidden = false;
        // Animate open
        answer.style.maxHeight = '0px';
        answer.style.overflow = 'hidden';
        answer.style.transition = 'max-height 0.3s cubic-bezier(0.4,0,0.2,1)';
        requestAnimationFrame(() => {
          answer.style.maxHeight = answer.scrollHeight + 'px';
        });
        answer.addEventListener('transitionend', () => {
          answer.style.maxHeight = null;
          answer.style.overflow = null;
        }, { once: true });
      } else {
        // Animate close
        answer.style.maxHeight = answer.scrollHeight + 'px';
        answer.style.overflow = 'hidden';
        requestAnimationFrame(() => {
          answer.style.transition = 'max-height 0.28s cubic-bezier(0.4,0,0.2,1)';
          answer.style.maxHeight = '0px';
        });
        answer.addEventListener('transitionend', () => {
          answer.hidden = true;
          answer.style.maxHeight = null;
          answer.style.overflow = null;
        }, { once: true });
      }
    });

    // Keyboard support: Enter / Space already handled by button,
    // but ensure focus ring is visible
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Home') {
        e.preventDefault();
        faqItems[0]?.querySelector('.faq-q')?.focus();
      }
      if (e.key === 'End') {
        e.preventDefault();
        faqItems[faqItems.length - 1]?.querySelector('.faq-q')?.focus();
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const nextItem = item.nextElementSibling;
        nextItem?.querySelector('.faq-q')?.focus();
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prevItem = item.previousElementSibling;
        prevItem?.querySelector('.faq-q')?.focus();
      }
    });
  });
};

/* ─── Contact Form Validation ────────────────────────── */
const initContactForm = () => {
  const form = $('#contact-form');
  if (!form) return;

  const fields = {
    'cf-name':  { errId: 'cf-name-err',  type: 'name' },
    'cf-email': { errId: 'cf-email-err', type: 'email' },
    'cf-phone': { errId: 'cf-phone-err', type: 'phone' },
  };

  const validateField = (id) => {
    const cfg = fields[id];
    if (!cfg) return true;
    const input = $(`#${id}`);
    const errEl = $(`#${cfg.errId}`);
    if (!input || !errEl) return true;

    const val = input.value.trim();
    clearError(input, errEl);

    if (cfg.type === 'name') {
      if (!val) { showError(input, errEl, 'Full name is required.'); return false; }
      if (val.length < 2) { showError(input, errEl, 'Name must be at least 2 characters.'); return false; }
    }
    if (cfg.type === 'email') {
      if (!val) { showError(input, errEl, 'Email address is required.'); return false; }
      if (!isEmail(val)) { showError(input, errEl, 'Please enter a valid email address.'); return false; }
    }
    if (cfg.type === 'phone') {
      if (!val) { showError(input, errEl, 'Phone number is required.'); return false; }
      if (!isPhone(val)) { showError(input, errEl, 'Please enter a valid phone number.'); return false; }
    }
    return true;
  };

  // Live validation on blur for required fields
  Object.keys(fields).forEach((id) => {
    const input = $(`#${id}`);
    if (input) input.addEventListener('blur', () => validateField(id));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const isValid = Object.keys(fields).every((id) => validateField(id));
    if (!isValid) {
      // Scroll to first error
      const firstError = form.querySelector('.has-error');
      firstError?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const submitBtn = form.querySelector('.btn-submit');
    const successEl = $('#contact-success');

    if (submitBtn) {
      submitBtn.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" style="animation:spin .8s linear infinite" aria-hidden="true">
          <circle cx="9" cy="9" r="7" stroke="currentColor" stroke-width="2" stroke-dasharray="28" stroke-dashoffset="10"/>
        </svg>
        Sending...
      `;
      submitBtn.disabled = true;
    }

    // Simulate async submit
    setTimeout(() => {
      form.querySelectorAll('.form-group').forEach((g) => (g.style.display = 'none'));
      form.querySelectorAll('.form-row').forEach((r) => (r.style.display = 'none'));
      if (submitBtn) submitBtn.style.display = 'none';
      if (successEl) successEl.hidden = false;
    }, 1200);
  });
};

/* ─── CSS @keyframes for spin (injected) ─────────────── */
const injectSpinKeyframe = () => {
  const style = document.createElement('style');
  style.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
  document.head.appendChild(style);
};

/* ─── Intersection Observer: Animate on scroll ───────── */
const initScrollAnimations = () => {
  if (!('IntersectionObserver' in window)) return;

  const animatables = $$('[data-animate], .metric-block, .service-card, .problem-card, .process-step, .why-benefit');
  animatables.forEach((el) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity .6s ease, transform .6s ease';
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  animatables.forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 80}ms`;
    observer.observe(el);
  });
};

/* ─── Number Counter Animation ───────────────────────── */
const initCounterAnimation = () => {
  if (!('IntersectionObserver' in window)) return;

  const counters = $$('.metric-number');
  if (!counters.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        animateCounter(entry.target);
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((el) => observer.observe(el));
};

const animateCounter = (el) => {
  const text = el.textContent.trim();
  // Skip complex strings that don't have a simple number pattern
  const match = text.match(/[\d.]+/);
  if (!match) return;

  const raw = parseFloat(match[0]);
  const prefix = text.startsWith('+') ? '+' : text.startsWith('-') ? '-' : '';
  const suffix = text.replace(prefix, '').replace(String(raw), '');
  const duration = 1800;
  const steps = 60;
  const increment = raw / steps;
  let current = 0;
  let step = 0;

  const timer = setInterval(() => {
    step++;
    current = Math.min(increment * step, raw);
    const display = Number.isInteger(raw)
      ? Math.round(current)
      : current.toFixed(1);
    el.textContent = prefix + display + suffix;

    if (step >= steps) {
      clearInterval(timer);
      el.textContent = text; // restore original
    }
  }, duration / steps);
};

/* ─── Active nav link highlight on scroll ────────────── */
const initNavHighlight = () => {
  const sections = $$('section[id]');
  const navLinks = $$('.nav-link[href^="#"]');

  const handleScroll = () => {
    const navH = parseInt(
      getComputedStyle(document.documentElement).getPropertyValue('--nav-h'),
      10
    ) || 72;

    let current = '';
    sections.forEach((sec) => {
      const top = sec.getBoundingClientRect().top - navH - 20;
      if (top <= 0) current = sec.id;
    });

    navLinks.forEach((link) => {
      const href = link.getAttribute('href').slice(1);
      link.classList.toggle('active', href === current);
      if (href === current) {
        link.style.color = 'var(--brand-red)';
        link.style.fontWeight = '600';
      } else {
        link.style.color = '';
        link.style.fontWeight = '';
      }
    });
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
};

/* ─── Initialize All ─────────────────────────────────── */
const init = () => {
  injectSpinKeyframe();
  initStickyNav();
  initMobileNav();
  initSmoothScroll();
  initPopup();
  initCarousel();
  initFaqAccordion();
  initContactForm();
  initScrollAnimations();
  initCounterAnimation();
  initNavHighlight();
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
