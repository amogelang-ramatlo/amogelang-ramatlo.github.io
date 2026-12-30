/**
 * Shared site bootstrap — loaded on every page.
 * Handles Light/Dark theme persistence, active navigation state, and mobile drawer.
 */

import { icon } from './icons.js';
import { ConstellationBackground } from './network.js';

const ThemeManager = {
  mediaQuery: window.matchMedia('(prefers-color-scheme: dark)'),

  getEffectiveTheme() {
    const explicit = document.documentElement.dataset.theme;
    if (explicit === 'light' || explicit === 'dark') return explicit;
    return this.mediaQuery.matches ? 'dark' : 'light';
  },

  syncToggleButton() {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    const isDark = this.getEffectiveTheme() === 'dark';
    const nextLabel = isDark ? 'Switch to light mode' : 'Switch to dark mode';
    btn.setAttribute('aria-label', nextLabel);
    btn.setAttribute('title', nextLabel);
  },

  setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('theme', theme);
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
    this.syncToggleButton();
  },

  init() {
    this.syncToggleButton();

    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.addEventListener('click', () => {
        const next = this.getEffectiveTheme() === 'dark' ? 'light' : 'dark';
        this.setTheme(next);
      });
    }

    // Keep icon synced if OS theme changes while user has no manual override
    this.mediaQuery.addEventListener('change', () => {
      if (!document.documentElement.dataset.theme) {
        this.syncToggleButton();
      }
    });
  },
};

const NavManager = {
  getCurrentPage() {
    const raw = window.location.pathname.split('/').pop() || '';
    if (!raw || raw === '/') return 'index.html';
    return raw.endsWith('.html') ? raw : `${raw}.html`;
  },

  highlightActiveLink() {
    const current = this.getCurrentPage();
    document.querySelectorAll('.site-nav .nav-link').forEach((link) => {
      const target = link.dataset.page || '';
      const isActive = target === current;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  },

  initMobileDrawer() {
    const toggle = document.getElementById('nav-toggle');
    const nav = document.getElementById('site-nav');
    if (!toggle || !nav) return;

    const setOpen = (open) => {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      toggle.innerHTML = icon(open ? 'x' : 'menu');
    };

    toggle.addEventListener('click', () => {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      setOpen(!isOpen);
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 820 && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
      }
    });
  },

  init() {
    this.highlightActiveLink();
    this.initMobileDrawer();
  },
};

document.addEventListener('DOMContentLoaded', () => {
  ThemeManager.init();
  NavManager.init();
  ConstellationBackground.init();
});
