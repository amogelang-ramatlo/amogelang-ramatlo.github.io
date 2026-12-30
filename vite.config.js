import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcDir = path.resolve(__dirname, 'src');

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
 * Lightweight zero-dependency HTML partial injector.
 * Replaces `<!-- @include partials/header.html -->` during dev and build,
 * and triggers a full reload in dev when any partial changes.
 */
function htmlPartialsPlugin() {
  const includePattern = /<!--\s*@include\s+([^\s]+)\s*-->/g;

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
        return output;
      },
    },
    handleHotUpdate({ file, server }) {
      const partialsDir = path.resolve(srcDir, 'partials');
      if (file.startsWith(partialsDir)) {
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
