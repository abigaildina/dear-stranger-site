/* ============================================================
   DEAR STRANGER PROJECT — script.js (v2)
   Behaviors:
     1. Nav scroll state (transparent → frosted glass)
     2. Mobile menu toggle (hamburger ↔ X)
     3. Scroll-reveal for sections and cards
     4. Subtle hero parallax (desktop only)
   ============================================================ */

(function () {
  'use strict';

  /* ============================================================
     HELPERS
  ============================================================ */

  // Run callback once DOM is ready
  function onReady(fn) {
    if (document.readyState !== 'loading') { fn(); }
    else { document.addEventListener('DOMContentLoaded', fn); }
  }


  /* ============================================================
     1. NAV — adds .nav--scrolled after user scrolls
  ============================================================ */
  function initNav() {
    const nav = document.getElementById('nav');
    if (!nav) return;

    let ticking = false;

    function updateNavState() {
      if (window.scrollY > 40) {
        nav.classList.add('nav--scrolled');
      } else {
        nav.classList.remove('nav--scrolled');
      }
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(updateNavState);
        ticking = true;
      }
    }, { passive: true });

    updateNavState(); // Set correct state on page load
  }


  /* ============================================================
     2. MOBILE MENU — toggle full-screen drawer
  ============================================================ */
  function initMobileMenu() {
    const navToggle = document.getElementById('navToggle');
    const navDrawer = document.getElementById('navDrawer');
    if (!navToggle || !navDrawer) return;

    const drawerLinks = navDrawer.querySelectorAll('.drawer__link');
    let isOpen = false;

    function openMenu() {
      isOpen = true;
      navDrawer.classList.add('is-open');
      navDrawer.setAttribute('aria-hidden', 'false');
      navToggle.setAttribute('aria-expanded', 'true');
      navToggle.setAttribute('aria-label', 'close menu');
      document.body.style.overflow = 'hidden';

      // Animate spans into × shape
      const spans = navToggle.querySelectorAll('span');
      spans[0].style.transform = 'rotate(45deg) translate(4.5px, 4.5px)';
      spans[1].style.transform = 'rotate(-45deg) translate(4.5px, -4.5px)';
    }

    function closeMenu() {
      isOpen = false;
      navDrawer.classList.remove('is-open');
      navDrawer.setAttribute('aria-hidden', 'true');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'open menu');
      document.body.style.overflow = '';

      // Reset spans back to hamburger
      const spans = navToggle.querySelectorAll('span');
      spans[0].style.transform = '';
      spans[1].style.transform = '';
    }

    // Toggle on button click
    navToggle.addEventListener('click', function () {
      isOpen ? closeMenu() : openMenu();
    });

    // Close on any drawer link click (smooth scroll handles the rest)
    drawerLinks.forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen) closeMenu();
    });

    // Close on backdrop click (clicking outside the ul)
    navDrawer.addEventListener('click', function (e) {
      if (e.target === navDrawer) closeMenu();
    });
  }


  /* ============================================================
     3. SCROLL REVEAL
     Targets section elements and cards.
     Adds .reveal class + stagger delays, then observes.
  ============================================================ */
  function initScrollReveal() {
    // Elements to reveal — add selectors here freely
    const targets = [
      '.about__lead',
      '.about__body',
      '.pillar',
      '.note-card',
      '.drop-card',
      '.contact-card',
      '.platform-link',
      '.section__header',
      '.drops__coda',
      '.contact__closing',
    ];

    const elements = document.querySelectorAll(targets.join(', '));
    if (!elements.length) return;

    // Attach base reveal class
    elements.forEach(function (el) {
      el.classList.add('reveal');
    });

    // Stagger children inside grid parents
    function applyStagger(childSelector, parentSelector) {
      document.querySelectorAll(parentSelector).forEach(function (parent) {
        parent.querySelectorAll(childSelector).forEach(function (child, i) {
          const delayClass = 'reveal--d' + Math.min(i + 1, 5);
          child.classList.add(delayClass);
        });
      });
    }

    applyStagger('.pillar',        '.about__pillars');
    applyStagger('.note-card',     '.notes__grid');
    applyStagger('.drop-card',     '.drops__grid');
    applyStagger('.contact-card',  '.contact__cards');
    applyStagger('.platform-link', '.archive__platforms');

    // IntersectionObserver — fire once per element
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold:  0.1,
        rootMargin: '0px 0px -50px 0px',
      }
    );

    elements.forEach(function (el) {
      observer.observe(el);
    });
  }


  /* ============================================================
     4. HERO PARALLAX — desktop only, gentle depth effect
  ============================================================ */
  function initParallax() {
    const heroBg = document.querySelector('.hero__bg');
    if (!heroBg) return;

    // Only run on wider viewports — not needed (or pleasant) on mobile
    const mq = window.matchMedia('(min-width: 960px)');
    if (!mq.matches) return;

    let ticking = false;

    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          const scrolled = window.scrollY;
          // Moves bg up at 12% of scroll speed — subtle, not dizzying
          heroBg.style.transform = 'translate3d(0, ' + (scrolled * 0.12) + 'px, 0)';
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }


  /* ============================================================
     5. SMOOTH ANCHOR SCROLL — offset for fixed nav height
  ============================================================ */
  function initSmoothScroll() {
    const nav = document.getElementById('nav');

    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');
        if (targetId === '#' || !targetId) return;

        const target = document.querySelector(targetId);
        if (!target) return;

        e.preventDefault();

        const navHeight = nav ? nav.offsetHeight : 68;
        const targetTop = target.getBoundingClientRect().top + window.scrollY - navHeight;

        window.scrollTo({ top: targetTop, behavior: 'smooth' });
      });
    });
  }


  /* ============================================================
     INIT — run everything once DOM is ready
  ============================================================ */
  onReady(function () {
    initNav();
    initMobileMenu();
    initScrollReveal();
    initParallax();
    initSmoothScroll();
  });

})();
