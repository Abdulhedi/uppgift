/**
 * app.js – Startsida
 * Handles: mobile menu toggle, current-year footer, active nav link.
 */

'use strict';

/* ── Helpers ──────────────────────────────────────────────── */

/**
 * Safely query a single element. Returns null without throwing.
 * @param {string} selector
 * @param {Element|Document} [root=document]
 * @returns {Element|null}
 */
function qs(selector, root = document) {
  return root.querySelector(selector);
}

/* ── Mobile menu ──────────────────────────────────────────── */

function initMobileMenu() {
  const toggle = qs('#menuToggle');
  const menu   = qs('#mobileMenu');

  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';

    toggle.setAttribute('aria-expanded', String(!isOpen));
    menu.setAttribute('aria-hidden', String(isOpen));
    menu.classList.toggle('is-open', !isOpen);
  });

  /* Close menu when any mobile link is clicked */
  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      toggle.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-hidden', 'true');
      menu.classList.remove('is-open');
    });
  });

  /* Close on Escape key – WCAG 2.1.2 */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) {
      toggle.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-hidden', 'true');
      menu.classList.remove('is-open');
      toggle.focus();
    }
  });

  /* Close menu when focus leaves navbar – accessibility UX */
  document.addEventListener('focusin', e => {
    const navbar = qs('.navbar');
    if (navbar && !navbar.contains(e.target) && menu.classList.contains('is-open')) {
      toggle.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-hidden', 'true');
      menu.classList.remove('is-open');
    }
  });
}



/* ── Active nav-link highlight (IntersectionObserver) ─────── */

function initActiveNavLinks() {
  const sections = document.querySelectorAll('main section[id]');
  const links    = document.querySelectorAll('.navbar__link');

  if (!sections.length || !links.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      links.forEach(link => {
        const href = link.getAttribute('href');
        if (href === `#${entry.target.id}`) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    });
  }, {
    rootMargin: '-30% 0px -60% 0px',
    threshold: 0
  });

  sections.forEach(section => observer.observe(section));
}

/* ── Init ─────────────────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  setCurrentYear();
  initActiveNavLinks();
});