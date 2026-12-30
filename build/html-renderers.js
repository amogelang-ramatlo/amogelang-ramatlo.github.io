import fs from 'node:fs';
import path from 'node:path';
import { icon } from '../src/scripts/icons.js';

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function readJson(srcDir, relPath) {
  return JSON.parse(fs.readFileSync(path.resolve(srcDir, relPath), 'utf-8'));
}

export function renderExperienceTimeline(srcDir) {
  const items = readJson(srcDir, 'data/experience.json');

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

export function renderAboutExpertise(srcDir) {
  const { expertise } = readJson(srcDir, 'data/about.json');

  return expertise
    .map(
      (group) => `
      <div class="domain-group">
        <h3 class="domain-title">${escapeHtml(group.category)}</h3>
        <ul class="domain-items">
          ${group.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
        </ul>
      </div>`
    )
    .join('\n');
}

export function renderAboutSkills(srcDir) {
  const skillCategories = readJson(srcDir, 'data/skills.json');

  return skillCategories
    .map(
      (group) => `
      <div class="skill-group">
        <div class="skill-group-header">
          <h3 class="skill-group-title">${escapeHtml(group.category)}</h3>
          <span class="skill-group-count tabular">${group.items.length} technologies</span>
        </div>
        <div class="skill-grid">
          ${group.items
            .map(
              (skill) => `
              <div class="skill-tile">
                <span class="skill-icon-wrap">
                  <img src="${escapeHtml(skill.icon)}" alt="${escapeHtml(skill.name)}" width="28" height="28" loading="lazy" decoding="async" />
                </span>
                <span class="skill-name">${escapeHtml(skill.name)}</span>
              </div>`
            )
            .join('')}
        </div>
      </div>`
    )
    .join('\n');
}

export function renderAboutInterests(srcDir) {
  const { interests } = readJson(srcDir, 'data/about.json');

  return interests
    .map(
      (item) => `
      <div class="interest-card interest-card--${escapeHtml(item.slug)}">
        <span class="interest-icon">${icon(item.icon)}</span>
        <h3 class="interest-title">${escapeHtml(item.title)}</h3>
      </div>`
    )
    .join('\n');
}

export function renderEducationDegrees(srcDir) {
  const { degrees } = readJson(srcDir, 'data/education.json');

  return degrees
    .map(
      (deg, idx) => `
      <article class="edu-card">
        <div class="edu-logo-wrap">
          <img
            src="${escapeHtml(deg.logo)}"
            alt="${escapeHtml(deg.alt)}"
            width="73"
            height="116"
            ${idx === 0 ? 'fetchpriority="high"' : ''}
            decoding="async"
          />
        </div>
        <h2 class="edu-degree">${escapeHtml(deg.degree)}</h2>
        <p class="edu-institution">${escapeHtml(deg.institution)}</p>
        <time class="edu-period tabular">${escapeHtml(deg.period)}</time>
        <span class="edu-coursework-label">Relevant Coursework</span>
        <ul class="edu-coursework">
          ${deg.coursework.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
        </ul>
      </article>`
    )
    .join('\n');
}

export function renderEducationCertifications(srcDir) {
  const { certifications } = readJson(srcDir, 'data/education.json');

  return certifications
    .map((cert) => {
      const hasPreview = Boolean(cert.previewImg);
      const noteHtml = hasPreview
        ? `<p class="credential-note">
            ${icon('lock')}
            <span>Preview available (sensitive info hidden)</span>
          </p>`
        : `<p class="credential-note credential-note--verified">
            ${icon('shield')}
            <span>Verified credential &middot; Exam ${escapeHtml(cert.code)}</span>
          </p>`;

      const footerHtml = hasPreview
        ? `<button
            type="button"
            class="credential-action"
            data-cert-trigger
            data-cert-title="${escapeHtml(cert.fullTitle)}"
            data-cert-img="${escapeHtml(cert.previewImg)}"
          >
            <span class="credential-action-circle">${icon('zoom-in')}</span>
            <span>Preview</span>
          </button>`
        : `<span class="credential-status tabular">
            <span class="credential-action-circle credential-action-circle--teal">${icon('check')}</span>
            <span>Issued ${escapeHtml(cert.year)}</span>
          </span>`;

      return `
      <article class="credential-card">
        <span class="corner-ribbon corner-ribbon--cert">${escapeHtml(cert.badge)}</span>
        <div class="credential-logo-mat">
          <img src="${escapeHtml(cert.logo)}" alt="${escapeHtml(cert.alt)}" loading="lazy" decoding="async" />
        </div>
        <h4 class="credential-title">${escapeHtml(cert.title)}</h4>
        ${noteHtml}
        <div class="credential-footer">
          ${footerHtml}
        </div>
      </article>`;
    })
    .join('\n');
}

export function renderEducationAffiliations(srcDir) {
  const { affiliations } = readJson(srcDir, 'data/education.json');

  return affiliations
    .map(
      (org) => `
      <article class="credential-card">
        <span class="corner-ribbon corner-ribbon--member">${escapeHtml(org.badge)}</span>
        <div class="credential-logo-mat">
          <img src="${escapeHtml(org.logo)}" alt="${escapeHtml(org.alt)}" loading="lazy" decoding="async" />
        </div>
        <h4 class="credential-title">${escapeHtml(org.title)}</h4>
        <div class="credential-footer">
          <a
            href="${escapeHtml(org.url)}"
            target="_blank"
            rel="noopener noreferrer"
            class="credential-action"
          >
            <span class="credential-action-circle">${icon('external-link')}</span>
            <span>Official Site</span>
          </a>
        </div>
      </article>`
    )
    .join('\n');
}

export function renderCvUpdated(cvState) {
  return `<time datetime="${escapeHtml(cvState.updated.isoMonth)}" class="tabular">${escapeHtml(
    cvState.updated.label
  )}</time>`;
}

export function renderCvPreview(cvState) {
  const total = cvState.pages.length;
  return cvState.pages
    .map((page, idx) => {
      const alt =
        total > 1
          ? `Curriculum Vitae of Amogelang Ramatlo — Page ${page.pageNumber} of ${total}`
          : 'Curriculum Vitae of Amogelang Ramatlo';
      const priorityAttrs =
        idx === 0 ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"';

      return `
            <img
              src="${escapeHtml(page.url)}"
              alt="${escapeHtml(alt)}"
              class="cv-preview-img"
              width="${page.width}"
              height="${page.height}"
              ${priorityAttrs}
            />`;
    })
    .join('\n');
}
