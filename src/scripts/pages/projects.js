/**
 * Projects page — renders Master-Detail & Grid views from projects.json,
 * with bookmarkable `?p=<slug>` deep-linking.
 */

import projects from '../../data/projects.json';
import {
  PATH_CHECK,
  PATH_EXTERNAL_LINK,
  PATH_FILE_TEXT,
  PATH_GITHUB,
  svgIcon,
} from '../icons.js';

const PROJECT_ICONS = {
  check: PATH_CHECK,
  'external-link': PATH_EXTERNAL_LINK,
  'file-text': PATH_FILE_TEXT,
  github: PATH_GITHUB,
};

function projectIcon(name) {
  return svgIcon(PROJECT_ICONS[name] || '');
}

function statusPillHtml(status) {
  const variant = status === 'Live' ? 'status-pill--live' : 'status-pill--completed';
  return `<span class="status-pill ${variant}">${status}</span>`;
}

function demoActionHtml(project, compact = false) {
  if (project.isCurrentSite) {
    const label = compact ? 'Live' : project.demoLabel || 'Live';
    return `
      <span class="btn btn-subtle" aria-disabled="true" title="You are currently viewing this site">
        ${projectIcon('check')}
        <span>${label}</span>
      </span>`;
  }

  const label = compact
    ? project.demoIcon === 'file-text'
      ? 'Report'
      : 'Live'
    : project.demoLabel || 'Live Demo';

  return `
    <a
      href="${project.demoLink}"
      target="_blank"
      rel="noopener noreferrer"
      class="btn btn-primary"
    >
      ${projectIcon(project.demoIcon || 'external-link')}
      <span>${label}</span>
    </a>`;
}

function resolveInitialIndex() {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('p');
  if (!slug) return 0;
  const idx = projects.findIndex((p) => p.slug === slug);
  return idx >= 0 ? idx : 0;
}

function syncUrlSlug(slug) {
  const url = new URL(window.location.href);
  url.searchParams.set('p', slug);
  window.history.replaceState(null, '', `${url.pathname}${url.search}`);
}

const ProjectsPage = {
  activeIndex: 0,
  gridRendered: false,

  init() {
    this.selectorEl = document.getElementById('project-selector-list');
    this.detailEl = document.getElementById('project-detail-panel');
    this.gridEl = document.getElementById('project-grid-list');
    this.detailView = document.getElementById('view-detail');
    this.gridView = document.getElementById('view-grid');
    this.btnDetail = document.getElementById('btn-detail');
    this.btnGrid = document.getElementById('btn-grid');

    if (!this.selectorEl || !this.detailEl || !this.gridEl) return;

    this.activeIndex = resolveInitialIndex();
    this.renderSelector();
    this.renderDetail(this.activeIndex, false);
    this.bindEvents();
  },

  renderSelector() {
    this.selectorEl.innerHTML = projects
      .map(
        (p, idx) => `
        <button
          type="button"
          class="project-tile"
          data-index="${idx}"
          aria-current="${idx === this.activeIndex ? 'true' : 'false'}"
        >
          <img
            src="${p.imgThumb}"
            alt=""
            class="tile-thumb"
            width="72"
            height="56"
            decoding="async"
          />
          <span class="tile-body">
            <span class="tile-title">${p.shortTitle}</span>
            <span class="tag-list">
              ${p.stack
                .slice(0, 2)
                .map((s) => `<span class="tag">${s}</span>`)
                .join('')}
            </span>
          </span>
        </button>`
      )
      .join('');
  },

  renderDetail(index, updateUrl = true) {
    const p = projects[index];
    if (!p) return;

    this.activeIndex = index;

    this.selectorEl.querySelectorAll('.project-tile').forEach((btn) => {
      const isCurrent = Number(btn.dataset.index) === index;
      btn.setAttribute('aria-current', isCurrent ? 'true' : 'false');
    });

    this.detailEl.classList.remove('panel-enter');
    void this.detailEl.offsetWidth;
    this.detailEl.classList.add('panel-enter');

    this.detailEl.innerHTML = `
      <div class="detail-media">
        <img
          src="${p.img}"
          alt="${p.shortTitle} preview"
          width="960"
          height="540"
          fetchpriority="high"
          decoding="async"
        />
      </div>
      <div class="detail-header">
        <div>
          <span class="eyebrow">${p.type}</span>
          <h3 class="detail-title">${p.title}</h3>
        </div>
        ${statusPillHtml(p.status)}
      </div>
      <div class="tag-list">
        ${p.stack.map((s) => `<span class="tag">${s}</span>`).join('')}
      </div>
      <p class="detail-desc prose">${p.desc}</p>
      <div class="project-actions">
        ${demoActionHtml(p)}
        <a
          href="${p.githubLink}"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-secondary"
        >
          ${projectIcon('github')}
          <span>GitHub</span>
        </a>
      </div>`;

    if (updateUrl) {
      syncUrlSlug(p.slug);
    }
  },

  renderGrid() {
    if (this.gridRendered) return;
    this.gridRendered = true;
    this.gridEl.innerHTML = projects
      .map(
        (p, idx) => `
        <article class="card card-interactive project-grid-card">
          <div class="project-grid-media">
            <img
              src="${p.img}"
              alt="${p.shortTitle} preview"
              width="640"
              height="360"
              decoding="async"
            />
          </div>
          <div class="project-grid-meta">
            <span class="eyebrow">${p.type}</span>
            ${statusPillHtml(p.status)}
          </div>
          <h3 class="project-grid-title">${p.shortTitle}</h3>
          <p class="project-grid-desc">${p.desc}</p>
          <div class="project-grid-footer">
            <div class="tag-list">
              ${p.stack
                .slice(0, 3)
                .map((s) => `<span class="tag">${s}</span>`)
                .join('')}
            </div>
            <div class="project-actions project-actions--grid">
              ${demoActionHtml(p, true)}
              <a
                href="${p.githubLink}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-secondary"
              >
                ${projectIcon('github')}
                <span>GitHub</span>
              </a>
              <button
                type="button"
                class="btn btn-subtle"
                data-inspect-index="${idx}"
              >
                <span>Details</span>
              </button>
            </div>
          </div>
        </article>`
      )
      .join('');
  },

  switchView(view) {
    const isDetail = view === 'detail';
    if (!isDetail) {
      this.renderGrid();
    }
    this.detailView.hidden = !isDetail;
    this.gridView.hidden = isDetail;
    this.btnDetail?.setAttribute('aria-pressed', String(isDetail));
    this.btnGrid?.setAttribute('aria-pressed', String(!isDetail));
  },

  bindEvents() {
    this.selectorEl.addEventListener('click', (e) => {
      const tile = e.target.closest('.project-tile');
      if (!tile) return;
      this.renderDetail(Number(tile.dataset.index), true);
    });

    this.gridEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-inspect-index]');
      if (!btn) return;
      this.renderDetail(Number(btn.dataset.inspectIndex), true);
      this.switchView('detail');
    });

    this.btnDetail?.addEventListener('click', () => this.switchView('detail'));
    this.btnGrid?.addEventListener('click', () => this.switchView('grid'));
  },
};

document.addEventListener('DOMContentLoaded', () => ProjectsPage.init());
