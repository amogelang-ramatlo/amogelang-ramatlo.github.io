import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getCvBuildState } from './build/cv-preview.js';
import {
  renderAboutExpertise,
  renderAboutInterests,
  renderAboutSkills,
  renderCvPreview,
  renderCvUpdated,
  renderEducationAffiliations,
  renderEducationCertifications,
  renderEducationDegrees,
  renderExperienceTimeline,
} from './build/html-renderers.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcDir = path.resolve(__dirname, 'src');
const cvPdfPath = path.resolve(__dirname, 'public/docs/CV.pdf');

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
 * Build-time HTML partial, static-data, and CV preview pipeline.
 * - Replaces `<!-- @include partials/... -->` and `<!-- @render ... -->`.
 * - Generates WebP CV preview page(s) and Last Updated date directly from public/docs/CV.pdf
 *   (served from memory in dev, emitted into dist/ on build — zero tracked preview duplicates).
 */
function staticSitePlugin() {
  const includePattern = /<!--\s*@include\s+([^\s]+)\s*-->/g;
  const renderPattern = /<!--\s*@render\s+([a-z-]+)\s*-->/g;

  return {
    name: 'portfolio-static-site',

    async transformIndexHtml(html) {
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

      if (!renderPattern.test(output)) return output;
      renderPattern.lastIndex = 0;

      const needsCv = /<!--\s*@render\s+cv-(?:updated|preview)\s*-->/.test(output);
      const cvState = needsCv ? await getCvBuildState(__dirname) : null;

      const renderers = {
        experience: () => renderExperienceTimeline(srcDir),
        'about-expertise': () => renderAboutExpertise(srcDir),
        'about-skills': () => renderAboutSkills(srcDir),
        'about-interests': () => renderAboutInterests(srcDir),
        'education-degrees': () => renderEducationDegrees(srcDir),
        'education-certifications': () => renderEducationCertifications(srcDir),
        'education-affiliations': () => renderEducationAffiliations(srcDir),
        'cv-updated': () => renderCvUpdated(cvState),
        'cv-preview': () => renderCvPreview(cvState),
      };

      return output.replace(renderPattern, (_, key) => {
        const renderer = renderers[key];
        if (!renderer) {
          throw new Error(`Unknown HTML build renderer: ${key}`);
        }
        return renderer();
      });
    },

    configureServer(server) {
      server.watcher.add(cvPdfPath);

      server.middlewares.use(async (req, res, next) => {
        const urlPath = (req.url || '').split('?')[0];
        if (!urlPath.startsWith('/images/generated/cv-page-')) {
          return next();
        }
        try {
          const cvState = await getCvBuildState(__dirname);
          const page = cvState.pages.find((p) => p.url === urlPath);
          if (!page) return next();
          res.statusCode = 200;
          res.setHeader('Content-Type', 'image/webp');
          res.setHeader('Cache-Control', 'no-cache');
          res.end(page.buffer);
        } catch (err) {
          next(err);
        }
      });
    },

    async generateBundle() {
      const cvState = await getCvBuildState(__dirname);
      for (const page of cvState.pages) {
        this.emitFile({
          type: 'asset',
          fileName: page.fileName,
          source: page.buffer,
        });
      }
    },

    handleHotUpdate({ file, server }) {
      const normalized = path.resolve(file);
      const partialsDir = path.resolve(srcDir, 'partials');
      const dataDir = path.resolve(srcDir, 'data');
      if (
        normalized.startsWith(partialsDir) ||
        normalized.startsWith(dataDir) ||
        normalized === cvPdfPath
      ) {
        server.ws.send({ type: 'full-reload' });
        return [];
      }
    },
  };
}

// Ensure transformIndexHtml runs before Vite's built-in HTML asset bundling
function withPreOrder(plugin) {
  const original = plugin.transformIndexHtml;
  plugin.transformIndexHtml = {
    order: 'pre',
    handler: original,
  };
  return plugin;
}

export default defineConfig({
  root: 'src',
  publicDir: '../public',
  base: '/',
  plugins: [withPreOrder(staticSitePlugin())],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {
      input: getHtmlEntries(),
    },
  },
});
