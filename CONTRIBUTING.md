# Contributing & Repository Guidelines

This document defines the architecture, brand, accessibility, and verification standards for **amogelang-ramatlo.github.io**.

---

## 1. Architecture & Tech Stack

- **Multi-Page Application (MPA) with Vite:** All website source files live under `src/` (`root: 'src'` in `vite.config.js`). Vite builds flat top-level `.html` entries directly into `dist/` so GitHub Pages serves clean URLs (`/`, `/about`, `/projects`, `/projects.html`) with zero routing hacks.
- **No Frontend Framework Overhead:** Use semantic HTML5, modern CSS (Grid, Flexbox, Custom Properties, `@view-transition`, `@starting-style`), and modular vanilla ES JavaScript. Do not add Bootstrap, icon-font CDNs, or JS animation frameworks without a compelling need.
- **Shared HTML Partials:** Reusable chrome (`src/partials/head-common.html`, `header.html`, `footer.html`) is injected at build time via the local Vite plugin in `vite.config.js` using `<!-- @include partials/<file>.html -->`.
- **Separation of Concerns:**
  - `src/data/*.json` — structured portfolio content (experience, projects, education, skills).
  - `src/styles/` — design tokens first (`tokens.css`), followed by `base.css`, `layout.css`, `components.css`, `motion.css`, and page-specific stylesheets in `src/styles/pages/`.
  - `src/scripts/` — shared bootstrap (`main.js`), inline SVG icons (`icons.js`), and page-scoped scripts (`src/scripts/pages/`).
  - `public/` — static root files copied verbatim to `dist/` (favicons, downloadable PDFs).

---

## 2. Brand Guardrails (*Modern Analytical*)

- **Single Source of Truth:** Canonical design tokens (`tokens.css`), vector logos (`ar-core-primary.svg`, `ar-core-reversed.svg`), and the 5-file favicon suite originate from the `personal-brand` repository. Never hand-edit generated brand assets locally—update upstream and sync.
- **Zero Hardcoded Brand Colors:** Load `src/styles/tokens.css` first and map all UI colors to semantic `var(--color-*)` tokens.
- **Theme Contract:**
  - Light mode (`#F7F6F2` canvas / `#FFFFFF` surfaces) is the default brand theme.
  - Dark mode (`#121622` canvas / `#202638` surfaces) activates automatically via OS `prefers-color-scheme: dark` unless overridden by `<html data-theme="light">`, and via manual toggle persisted in `localStorage`.
  - Apply saved theme in `<head>` via a tiny render-blocking script so pages never flash the wrong theme.
- **Logo Swap:** Render `ar-core-primary.svg` on light surfaces and `ar-core-reversed.svg` on dark surfaces. Never type `AR` in body/heading fonts as a substitute for the custom vector monogram.
- **Typography Discipline:** Strictly `Manrope` (`600`, `700`), `Inter` (`400`, `500`, `600`), and `JetBrains Mono` (`400`, `500`). Cap long-form prose at `var(--prose-max-width)` (`65ch`) and enable `font-variant-numeric: tabular-nums` on dates, metrics, and tables.

---

## 3. Accessibility, Security & Privacy

- **Allow Zooming:** Never set `maximum-scale=1.0` or `user-scalable=no` on `<meta name="viewport">`.
- **Native Overlays:** Use native `<dialog>` with `showModal()` for modals (with `closedby="any"` + pointer-outside fallback for Safari and `overscroll-behavior: contain`).
- **Reduced Motion:** Opt into spatial animations with `@media (prefers-reduced-motion: no-preference)` and disable `@view-transition` under `prefers-reduced-motion: reduce`.
- **Forms & Links:** Every form control must have a matching `<label for="...">`. Every `target="_blank"` link must include `rel="noopener noreferrer"`.
- **No Inline Styles or JS Handlers:** Avoid inline `style="..."` attributes and `javascript:void(0)` / `onclick="..."` handlers.
- **Public PII Guardrail:** Never commit private phone numbers, identity numbers, residential addresses, or unredacted certificates in `public/docs/CV.pdf` or certificate preview images.

---

## 4. Asset & Media Hygiene

- Prefer **WebP** for raster photography/previews and **SVG** for logos and icons.
- Resize thumbnails to match display dimensions; avoid multi-megabyte PNGs or GIFs.
- Remove unused assets promptly rather than leaving dead files in Git.

---

## 5. Local Development & Pre-Commit Verification

```bash
npm install
npm run dev       # Local dev server with live reload
npm run build     # Production build into dist/
npm run preview   # Preview the production dist/ bundle locally
```

Before committing any UI or code milestone, verify:
1. `npm run build` succeeds with zero errors.
2. Both **Light** and **Dark** themes render cleanly on desktop (`>= 1280px`) and mobile (`<= 390px`).
3. Logo swap, favicons, View Transitions, `?p=<slug>` deep-linking on Projects, native `<dialog>` certificate preview, CV download, and contact form validation work with zero console or network errors.
