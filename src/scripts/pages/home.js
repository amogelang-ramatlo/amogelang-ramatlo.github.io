/**
 * Home page script — accessible role typewriter + featherweight HiDPI
 * token-colored geometric constellation network (zero Three.js, pauses off-tab).
 */

const ROLES = [
  'AI & Data Associate',
  'Data Scientist',
  'Quantitative Analyst',
  'AI/ML Engineer',
];

function initTypewriter() {
  const target = document.getElementById('role-typewriter');
  if (!target) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    target.textContent = ROLES[0];
    return;
  }

  let wordIdx = 0;
  let charIdx = ROLES[0].length;
  let isDeleting = false;

  target.textContent = ROLES[0];

  const tick = () => {
    const word = ROLES[wordIdx];
    charIdx += isDeleting ? -1 : 1;
    target.textContent = word.slice(0, charIdx);

    let delay = isDeleting ? 45 : 85;
    if (!isDeleting && charIdx === word.length) {
      delay = 2200;
      isDeleting = true;
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      wordIdx = (wordIdx + 1) % ROLES.length;
      delay = 260;
    }

    window.setTimeout(tick, delay);
  };

  window.setTimeout(() => {
    isDeleting = true;
    tick();
  }, 2200);
}

/**
 * Parses a computed hex color token (#RRGGBB) from tokens.css into RGB components
 * so the canvas strictly follows the active Light/Dark theme with zero hardcoded colors.
 */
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

const ConstellationCanvas = {
  canvas: null,
  ctx: null,
  nodes: [],
  rafId: null,
  width: 0,
  height: 0,
  dpr: 1,
  palette: null,

  init() {
    this.canvas = document.getElementById('home-network');
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext('2d');
    if (!this.ctx) return;

    this.refreshPalette();
    this.resize();
    this.seedNodes();

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) {
      this.drawFrame(false);
    } else {
      this.start();
    }

    // Re-sync colors immediately when Light/Dark theme changes
    new MutationObserver(() => {
      this.refreshPalette();
      if (reducedMotion.matches) this.drawFrame(false);
    }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      this.refreshPalette();
      if (reducedMotion.matches) this.drawFrame(false);
    });

    // Pause animation completely when tab is hidden to save battery & CPU
    document.addEventListener('visibilitychange', () => {
      if (reducedMotion.matches) return;
      if (document.hidden) {
        this.stop();
      } else {
        this.start();
      }
    });

    let resizeTimer;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        this.resize();
        this.seedNodes();
        if (reducedMotion.matches) this.drawFrame(false);
      }, 140);
    });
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
      nodeAlpha: isDark ? 0.34 : 0.24,
      lineAlpha: isDark ? 0.16 : 0.12,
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
      vx: (Math.random() - 0.5) * 0.32,
      vy: (Math.random() - 0.5) * 0.32,
      r: Math.random() * 1.35 + 1.0,
      useSecondary: idx % 3 === 0,
    }));
  },

  drawFrame(advance = true) {
    const { ctx, width, height, nodes, palette } = this;
    ctx.clearRect(0, 0, width, height);

    const maxDist = Math.min(width, height) < 520 ? 110 : 145;
    const [pr, pg, pb] = palette.primary;
    const [sr, sg, sb] = palette.secondary;

    for (let i = 0; i < nodes.length; i += 1) {
      const a = nodes[i];
      if (advance) {
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;
      }

      for (let j = i + 1; j < nodes.length; j += 1) {
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);

        if (dist < maxDist) {
          const strength = 1 - dist / maxDist;
          const [lr, lg, lb] = a.useSecondary && b.useSecondary ? [sr, sg, sb] : [pr, pg, pb];
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(${lr}, ${lg}, ${lb}, ${(palette.lineAlpha * strength).toFixed(3)})`;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
      }
    }

    for (let i = 0; i < nodes.length; i += 1) {
      const n = nodes[i];
      const [nr, ng, nb] = n.useSecondary ? [sr, sg, sb] : [pr, pg, pb];
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${nr}, ${ng}, ${nb}, ${palette.nodeAlpha})`;
      ctx.fill();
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
};

document.addEventListener('DOMContentLoaded', () => {
  initTypewriter();
  ConstellationCanvas.init();
});
