/**
 * Shared site bootstrap — loaded on every page.
 * Handles Light/Dark theme persistence, active navigation state,
 * unified native <dialog> mobile menu, and shared constellation background.
 */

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
    document.querySelectorAll('.site-nav .nav-link, #mobile-nav-dialog .mobile-nav-link').forEach((link) => {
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
    const dialog = document.getElementById('mobile-nav-dialog');
    if (!toggle || !dialog) return;

    toggle.addEventListener('click', () => {
      if (dialog.open) {
        dialog.close();
      } else {
        dialog.showModal();
        toggle.setAttribute('aria-expanded', 'true');
      }
    });

    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
      toggle.setAttribute('aria-expanded', 'false');
    });

    dialog.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        if (dialog.open) dialog.close();
      });
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 820 && dialog.open) {
        dialog.close();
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
