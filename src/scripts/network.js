/**
 * Shared featherweight HiDPI geometric constellation background.
 * - Persists node state in sessionStorage across MPA navigations for continuous motion.
 * - Projects the exact same global constellation into selected inner `--color-bg` cards
 *   sitting atop the solid `.page-sheet` so they act as subtle windows into the main
 *   background without making `.page-sheet` translucent or breaking CSS Subgrid/contrast.
 * - Caches window rects and refreshes them only on scroll/resize/DOM mutations (zero
 *   per-frame layout thrashing), skips off-screen cards via IntersectionObserver, pauses
 *   when hidden/prerendering, supports bfcache, and respects reduced-motion/transparency.
 */

const STORAGE_KEY = 'portfolio_constellation_v1';

// Only selected content containers sharing the main `--color-bg` tone act as constellation windows
const WINDOW_SELECTORS = [
  '.domain-group',
  '.skill-group',
  '.interest-card',
  '.experience-card',
  '.edu-card',
  '.credential-card',
  '.project-detail',
  '.project-grid-card',
  '.contact-form-panel',
  '.contact-sidebar',
].join(', ');

function parseRgbToken(cssVarName) {
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue(cssVarName)
    .trim();

  if (raw.startsWith('#') && raw.length === 7) {
    return [
      parseInt(raw.slice(1, 3), 16),
      parseInt(raw.slice(3, 5), 16),
      parseInt(raw.slice(5, 7), 16),
    ];
  }

  const match = raw.match(/\d+/g);
  return match && match.length >= 3 ? match.slice(0, 3).map(Number) : [36, 59, 138];
}

export const ConstellationBackground = {
  canvas: null,
  ctx: null,
  nodes: [],
  windows: new Map(), // Element -> { canvas, ctx, visible, left, top, w, h }
  intersectionObserver: null,
  domObserver: null,
  themeObserver: null,
  rafId: null,
  resizeTimer: null,
  rectsDirty: true,
  width: 0,
  height: 0,
  dpr: 1,
  palette: null,

  init() {
    let canvas = document.getElementById('bg-network');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'bg-network';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.prepend(canvas);
    }

    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    if (!this.ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reducedTransparency = window.matchMedia('(prefers-reduced-transparency: reduce)');

    this.refreshPalette();
    this.resize();
    if (!this.restoreNodes(!reducedMotion.matches)) {
      this.seedNodes();
    }

    if (!reducedTransparency.matches) {
      this.setupWindowObserver();
      this.scanWindows();
      // Re-scan after page scripts populate cards (and when Projects swaps Detail/Grid HTML)
      window.requestAnimationFrame(() => {
        this.scanWindows();
        if (reducedMotion.matches) this.drawFrame(false);
      });
    }

    const startOrPaint = () => {
      this.rectsDirty = true;
      this.drawFrame(false);
      if (!reducedMotion.matches && !document.hidden) {
        this.start();
      }
    };

    // Keep Speculation Rules prerendered tabs idle until activated, then sync latest node state
    if (document.prerendering) {
      document.addEventListener(
        'prerenderingchange',
        () => {
          this.refreshPalette();
          this.resize();
          this.restoreNodes(!reducedMotion.matches);
          if (!reducedTransparency.matches) this.scanWindows();
          startOrPaint();
        },
        { once: true }
      );
    } else {
      startOrPaint();
    }

    window.addEventListener(
      'scroll',
      () => {
        this.rectsDirty = true;
        if (reducedMotion.matches) this.drawFrame(false);
      },
      { passive: true }
    );

    window.addEventListener('pagehide', (event) => {
      this.saveNodes();
      this.stop();
      if (!event.persisted) {
        this.destroy();
      }
    });

    // Cleanly resume after Back-Forward Cache (bfcache) restoration
    window.addEventListener('pageshow', (event) => {
      if (!event.persisted) return;
      this.refreshPalette();
      this.restoreNodes(!reducedMotion.matches);
      this.rectsDirty = true;
      if (!reducedMotion.matches && !document.hidden) {
        this.start();
      } else {
        this.drawFrame(false);
      }
    });

    document.addEventListener(
      'click',
      (e) => {
        const link = e.target.closest('a[href]');
        if (link && link.origin === window.location.origin) {
          this.saveNodes();
        }
      },
      { capture: true }
    );

    this.themeObserver = new MutationObserver(() => {
      this.refreshPalette();
      if (reducedMotion.matches) this.drawFrame(false);
    });
    this.themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      this.refreshPalette();
      if (reducedMotion.matches) this.drawFrame(false);
    });

    document.addEventListener('visibilitychange', () => {
      if (reducedMotion.matches) return;
      if (document.hidden) {
        this.saveNodes();
        this.stop();
      } else {
        this.rectsDirty = true;
        this.start();
      }
    });

    window.addEventListener('resize', () => {
      window.clearTimeout(this.resizeTimer);
      this.resizeTimer = window.setTimeout(() => {
        const prevW = this.width || 1;
        const prevH = this.height || 1;
        this.resize();
        const sx = this.width / prevW;
        const sy = this.height / prevH;
        this.nodes.forEach((n) => {
          n.x = Math.min(Math.max(n.x * sx, 0), this.width);
          n.y = Math.min(Math.max(n.y * sy, 0), this.height);
        });
        this.rectsDirty = true;
        if (reducedMotion.matches) this.drawFrame(false);
      }, 140);
    });
  },

  setupWindowObserver() {
    this.intersectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const record = this.windows.get(entry.target);
          if (record) {
            record.visible = entry.isIntersecting;
            if (entry.isIntersecting) this.rectsDirty = true;
          }
        }
      },
      { rootMargin: '80px' }
    );

    const main = document.getElementById('main-content');
    if (main) {
      let scanQueued = false;
      this.domObserver = new MutationObserver(() => {
        if (scanQueued) return;
        scanQueued = true;
        window.requestAnimationFrame(() => {
          scanQueued = false;
          this.scanWindows();
        });
      });
      this.domObserver.observe(main, { childList: true, subtree: true });
    }
  },

  scanWindows() {
    // Clean up any detached elements so zero detached DOM nodes are retained
    for (const [el, rec] of this.windows.entries()) {
      if (!el.isConnected || !rec.canvas.isConnected) {
        this.intersectionObserver?.unobserve(el);
        this.windows.delete(el);
      }
    }

    document.querySelectorAll(WINDOW_SELECTORS).forEach((el) => {
      if (this.windows.has(el)) return;

      el.classList.add('constellation-window');
      let pane = el.querySelector(':scope > .constellation-pane');
      if (!pane) {
        pane = document.createElement('canvas');
        pane.className = 'constellation-pane';
        pane.setAttribute('aria-hidden', 'true');
        el.prepend(pane);
      }

      const ctx = pane.getContext('2d');
      if (!ctx) return;

      const record = { canvas: pane, ctx, visible: true, left: 0, top: 0, w: 0, h: 0 };
      this.windows.set(el, record);
      this.intersectionObserver?.observe(el);
    });

    this.rectsDirty = true;
  },

  refreshWindowRects() {
    // Batch all layout reads in one pass before mutating canvas backing dimensions
    const updates = [];
    for (const [el, rec] of this.windows.entries()) {
      if (!rec.visible) continue;
      const rect = el.getBoundingClientRect();
      updates.push({
        rec,
        left: rect.left,
        top: rect.top,
        w: Math.max(Math.round(rect.width), 0),
        h: Math.max(Math.round(rect.height), 0),
      });
    }

    for (const u of updates) {
      u.rec.left = u.left;
      u.rec.top = u.top;
      if (u.w === 0 || u.h === 0) {
        u.rec.w = 0;
        u.rec.h = 0;
        continue;
      }
      if (u.rec.w !== u.w || u.rec.h !== u.h) {
        u.rec.w = u.w;
        u.rec.h = u.h;
        u.rec.canvas.width = Math.floor(u.w * this.dpr);
        u.rec.canvas.height = Math.floor(u.h * this.dpr);
      }
    }

    this.rectsDirty = false;
  },

  saveNodes() {
    if (!this.nodes.length) return;
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          w: this.width,
          h: this.height,
          ts: Date.now(),
          nodes: this.nodes,
        })
      );
    } catch {
      // Ignore storage failures in restricted modes
    }
  },

  restoreNodes(advanceElapsed = true) {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const saved = JSON.parse(raw);
      if (!Array.isArray(saved.nodes) || saved.nodes.length === 0) return false;

      const sx = saved.w > 0 ? this.width / saved.w : 1;
      const sy = saved.h > 0 ? this.height / saved.h : 1;
      const elapsedFrames = advanceElapsed
        ? Math.min(Math.max((Date.now() - (saved.ts || Date.now())) / 16.67, 0), 18)
        : 0;

      this.nodes = saved.nodes.map((n) => {
        let x = n.x * sx + n.vx * elapsedFrames;
        let y = n.y * sy + n.vy * elapsedFrames;
        let vx = n.vx;
        let vy = n.vy;

        if (x < 0 || x > this.width) {
          vx *= -1;
          x = Math.min(Math.max(x, 0), this.width);
        }
        if (y < 0 || y > this.height) {
          vy *= -1;
          y = Math.min(Math.max(y, 0), this.height);
        }

        return { x, y, vx, vy, r: n.r, useSecondary: Boolean(n.useSecondary) };
      });
      return true;
    } catch {
      return false;
    }
  },

  refreshPalette() {
    const primary = parseRgbToken('--color-primary');
    const secondary = parseRgbToken('--color-secondary');
    const explicit = document.documentElement.dataset.theme;
    const isDark =
      explicit === 'dark' ||
      (!explicit && window.matchMedia('(prefers-color-scheme: dark)').matches);

    this.palette = {
      primary,
      secondary,
      nodeAlpha: isDark ? 0.38 : 0.28,
      lineAlpha: isDark ? 0.18 : 0.14,
      // Subtle recessed intensity inside inner content containers so copy stays effortless to read
      windowScale: isDark ? 0.72 : 0.68,
    };
  },

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  },

  seedNodes() {
    const area = this.width * this.height;
    const count = Math.min(Math.max(Math.floor(area / 26000), 22), 54);
    this.nodes = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.35 + 1.0,
      useSecondary: idx % 3 === 0,
    }));
  },

  drawToContext(ctx, offsetX, offsetY, clipW, clipH, alphaScale = 1) {
    const { nodes, palette } = this;
    const maxDist = Math.min(this.width, this.height) < 520 ? 110 : 145;
    const [pr, pg, pb] = palette.primary;
    const [sr, sg, sb] = palette.secondary;
    const nodeAlpha = palette.nodeAlpha * alphaScale;
    const lineAlpha = palette.lineAlpha * alphaScale;
    const pad = maxDist;

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, clipW, clipH);

    for (let i = 0; i < nodes.length; i += 1) {
      const a = nodes[i];
      const ax = a.x - offsetX;
      const ay = a.y - offsetY;
      if (ax < -pad || ax > clipW + pad || ay < -pad || ay > clipH + pad) continue;

      for (let j = i + 1; j < nodes.length; j += 1) {
        const b = nodes[j];
        const bx = b.x - offsetX;
        const by = b.y - offsetY;
        const dist = Math.hypot(ax - bx, ay - by);
        if (dist < maxDist) {
          const strength = 1 - dist / maxDist;
          const [lr, lg, lb] = a.useSecondary && b.useSecondary ? [sr, sg, sb] : [pr, pg, pb];
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.strokeStyle = `rgba(${lr}, ${lg}, ${lb}, ${(lineAlpha * strength).toFixed(3)})`;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
      }
    }

    for (let i = 0; i < nodes.length; i += 1) {
      const n = nodes[i];
      const nx = n.x - offsetX;
      const ny = n.y - offsetY;
      if (nx < -4 || nx > clipW + 4 || ny < -4 || ny > clipH + 4) continue;
      const [nr, ng, nb] = n.useSecondary ? [sr, sg, sb] : [pr, pg, pb];
      ctx.beginPath();
      ctx.arc(nx, ny, n.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${nr}, ${ng}, ${nb}, ${nodeAlpha.toFixed(3)})`;
      ctx.fill();
    }
  },

  drawFrame(advance = true) {
    if (advance) {
      for (let i = 0; i < this.nodes.length; i += 1) {
        const a = this.nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > this.width) a.vx *= -1;
        if (a.y < 0 || a.y > this.height) a.vy *= -1;
      }
    }

    if (this.rectsDirty && this.windows.size > 0) {
      this.refreshWindowRects();
    }

    // 1. Main global background canvas
    this.drawToContext(this.ctx, 0, 0, this.width, this.height, 1);

    // 2. Synchronized recessed windows inside selected inner cards (cached rects, visible only)
    for (const rec of this.windows.values()) {
      if (!rec.visible || rec.w === 0 || rec.h === 0) continue;
      this.drawToContext(rec.ctx, rec.left, rec.top, rec.w, rec.h, this.palette.windowScale);
    }
  },

  start() {
    if (this.rafId !== null) return;
    const loop = () => {
      this.drawFrame(true);
      this.rafId = window.requestAnimationFrame(loop);
    };
    this.rafId = window.requestAnimationFrame(loop);
  },

  stop() {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  },

  destroy() {
    this.stop();
    window.clearTimeout(this.resizeTimer);
    this.intersectionObserver?.disconnect();
    this.domObserver?.disconnect();
    this.themeObserver?.disconnect();
    this.windows.clear();
  },
};
