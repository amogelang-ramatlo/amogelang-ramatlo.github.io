import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcDir = path.resolve(__dirname, 'src');

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/**
 * Build-time renderer for Experience timeline from src/data/experience.json.
 * Keeps JSON as the single source of truth while shipping complete HTML on frame 1
 * (zero client-side JS fetch/render delay and zero layout shift).
 */
function renderExperienceTimeline() {
  const dataPath = path.resolve(srcDir, 'data/experience.json');
  const items = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

  return items
    .map((item) => {
      const currentClass = item.current ? ' timeline-item--current' : '';
      const statusBadge = item.current
        ? '<span class="status-pill status-pill--live">Current</span>'
        : '';

      const summaryHtml = item.summary
        ? `<p class="experience-summary prose">${escapeHtml(item.summary)}</p>`
        : '';

      const bulletsHtml = item.highlights?.length
        ? `<ul class="experience-bullets prose">${item.highlights
            .map((b) => `<li>${escapeHtml(b)}</li>`)
            .join('')}</ul>`
        : '';

      const tagsHtml = item.tags?.length
        ? `<div class="tag-list">${item.tags
            .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
            .join('')}</div>`
        : '';

      return `
        <article class="timeline-item${currentClass}">
          <div class="experience-card">
            <div class="experience-header">
              <div>
                <h2 class="experience-role">${escapeHtml(item.role)}</h2>
                <p class="experience-org">${escapeHtml(item.organisation)}</p>
              </div>
              <div class="experience-meta">
                ${statusBadge}
                <time class="experience-period tabular">${escapeHtml(item.period)}</time>
              </div>
            </div>
            ${summaryHtml}
            ${bulletsHtml}
            ${tagsHtml}
          </div>
        </article>`;
    })
    .join('\n');
}

/**
 * Discovers all top-level HTML entry points inside src/ so adding a new page
 * automatically registers it in Vite's multi-page production build.
 */
function getHtmlEntries() {
  if (!fs.existsSync(srcDir)) return {};
  const entries = {};
  for (const file of fs.readdirSync(srcDir)) {
    if (file.endsWith('.html')) {
      const name = path.basename(file, '.html');
      entries[name] = path.resolve(srcDir, file);
    }
  }
  return entries;
}

/**
 * Lightweight zero-dependency HTML partial & static-data injector.
 * Replaces `<!-- @include partials/header.html -->` and `<!-- @render experience -->`
 * during dev and build, and triggers a full reload in dev when partials or data change.
 */
function htmlPartialsPlugin() {
  const includePattern = /<!--\s*@include\s+([^\s]+)\s*-->/g;
  const renderPattern = /<!--\s*@render\s+([a-z-]+)\s*-->/g;
  const renderers = {
    experience: renderExperienceTimeline,
  };

  return {
    name: 'html-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        let output = html;
        while (includePattern.test(output)) {
          includePattern.lastIndex = 0;
          output = output.replace(includePattern, (_, relPath) => {
            const fullPath = path.resolve(srcDir, relPath);
            if (!fs.existsSync(fullPath)) {
              throw new Error(`HTML partial not found: ${fullPath}`);
            }
            return fs.readFileSync(fullPath, 'utf-8');
          });
        }
        output = output.replace(renderPattern, (_, key) => {
          const renderer = renderers[key];
          if (!renderer) {
            throw new Error(`Unknown HTML build renderer: ${key}`);
          }
          return renderer();
        });
        return output;
      },
    },
    handleHotUpdate({ file, server }) {
      const partialsDir = path.resolve(srcDir, 'partials');
      const dataDir = path.resolve(srcDir, 'data');
      if (file.startsWith(partialsDir) || file.startsWith(dataDir)) {
        server.ws.send({ type: 'full-reload' });
        return [];
      }
    },
  };
}

export default defineConfig({
  root: 'src',
  publicDir: '../public',
  base: '/',
  plugins: [htmlPartialsPlugin()],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {
      input: getHtmlEntries(),
    },
  },
});
