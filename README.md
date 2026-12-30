# Amogelang Ramatlo — Personal Portfolio

[![Website Status](https://img.shields.io/website?url=https%3A%2F%2Famogelang-ramatlo.github.io&up_message=online&up_color=success)](https://amogelang-ramatlo.github.io)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

> **Live Site:** [amogelang-ramatlo.github.io](https://amogelang-ramatlo.github.io)

Personal and professional portfolio showcasing work in **Data Science**, **Quantitative Finance**, and **AI/ML Engineering**, styled under the **Modern Analytical** design system.

---

## Architecture & Technical Stack

- **Build Tooling:** [Vite](https://vite.dev/) configured in Multi-Page Application (MPA) mode (`root: 'src'`) with a lightweight build-time HTML partial injector — zero frontend framework runtime overhead.
- **Core Web Platform:** Semantic HTML5, modular CSS3 (Grid, Flexbox, Custom Properties, `@view-transition`, `@starting-style`), and vanilla ES modules.
- **Design System:** Canonical *Modern Analytical* tokens (`src/styles/tokens.css`), `Manrope` + `Inter` + `JetBrains Mono`, Light-mode default with automatic OS Dark Mode and persisted manual toggle, and `AR` vector monogram swap.
- **Overlays & Media:** Native HTML `<dialog>` for redacted certificate previews, inline Lucide SVG icons (zero icon-font CDNs), and optimized WebP imagery.
- **Contact & Hosting:** Serverless [Web3Forms](https://web3forms.com/) submission and automated GitHub Actions deployment to GitHub Pages.

---

## Folder Structure

```text
├── .github/workflows/deploy.yml   # Automated Vite build -> GitHub Pages deploy
├── public/                        # Static root assets (favicons, WebP media, PDFs)
├── src/                           # Vite root (builds flat dist/*.html routes)
│   ├── *.html                     # 7 pages: index, about, experience, education, projects, resume, contact
│   ├── partials/                  # Shared head-common, header, and footer HTML fragments
│   ├── styles/                    # tokens.css, base, layout, components, motion, pages/
│   ├── scripts/                   # Shared main.js, icons.js, and per-page ES modules
│   ├── data/                      # Structured JSON data (experience, projects, education, skills)
│   └── assets/logo/               # Canonical AR vector monograms (primary & reversed)
├── vite.config.js
├── CONTRIBUTING.md
└── package.json
```

---

## Key Features

- **Bookmarkable Multi-Page Navigation:** Clean flat routes (`/`, `/about`, `/experience`, `/education`, `/projects`, `/resume`, `/contact`) with Cross-Document View Transitions and `?p=<slug>` deep-linking for individual projects.
- **Theme System (No FOUC):** Render-blocking theme initializer applies saved preferences before first paint and swaps `ar-core-primary.svg` ↔ `ar-core-reversed.svg` automatically.
- **Redacted Credential Viewer:** Native `<dialog>` modal previews redacted professional certificates (Azure AI-900, RE5) with Escape, close-button, and backdrop light-dismiss support.
- **Structured Content Data:** Experience timeline (Universal Paper, Wits), projects, academic credentials, and skills live in `src/data/*.json` for easy maintenance.
- **Web-Safe Curriculum Vitae:** Public PDF and high-resolution WebP preview generated without private phone numbers or sensitive identifiers.

---

## Local Development

```bash
npm install
npm run dev       # Start local dev server with live reload
npm run build     # Build production bundle into dist/
npm run preview   # Preview the production dist/ bundle locally
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for brand guardrails, accessibility standards, and pre-commit verification checks.
