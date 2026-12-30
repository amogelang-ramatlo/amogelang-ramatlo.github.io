/**
 * Education page — renders Degrees, Certifications, Achievements, Affiliations,
 * and powers the native <dialog> redacted certificate preview modal.
 */

import educationData from '../../data/education.json';
import { icon } from '../icons.js';

function renderDegrees() {
  const grid = document.getElementById('degrees-grid');
  if (!grid) return;

  grid.innerHTML = educationData.degrees
    .map(
      (deg) => `
      <article class="card edu-card">
        <div class="logo-mat">
          <img src="${deg.logo}" alt="${deg.alt}" loading="lazy" />
        </div>
        <time class="edu-period tabular">${deg.period}</time>
        <h3 class="edu-degree">${deg.degree}</h3>
        <p class="edu-institution">${deg.institution}</p>
        <span class="edu-coursework-label">Relevant Coursework</span>
        <ul class="edu-coursework">
          ${deg.coursework.map((c) => `<li>${c}</li>`).join('')}
        </ul>
      </article>`
    )
    .join('');
}

function renderCertifications() {
  const grid = document.getElementById('certifications-grid');
  if (!grid) return;

  grid.innerHTML = educationData.certifications
    .map(
      (cert) => `
      <article class="card card-interactive credential-card">
        <div class="credential-top">
          <span class="tag">${cert.badge}</span>
          <time class="edu-period tabular">${cert.year}</time>
        </div>
        <div class="logo-mat">
          <img src="${cert.logo}" alt="${cert.alt}" loading="lazy" />
        </div>
        <h3>${cert.title}</h3>
        <p class="credential-note">
          ${icon('lock')}
          <span>Redacted preview available (sensitive info hidden)</span>
        </p>
        <div class="credential-actions">
          <button
            type="button"
            class="btn btn-primary"
            data-cert-trigger
            data-cert-title="${cert.fullTitle}"
            data-cert-img="${cert.previewImg}"
          >
            ${icon('zoom-in')}
            <span>Preview Certificate</span>
          </button>
        </div>
      </article>`
    )
    .join('');
}

function renderAchievements() {
  const list = document.getElementById('achievements-list');
  if (!list) return;

  list.innerHTML = educationData.achievements
    .map(
      (item) => `
      <article class="card achievement-item">
        <time class="achievement-year tabular">${item.year}</time>
        <div class="achievement-copy">
          <h3 class="achievement-title">${item.title}</h3>
          ${item.note ? `<p class="achievement-note">${item.note}</p>` : ''}
        </div>
      </article>`
    )
    .join('');
}

function renderAffiliations() {
  const grid = document.getElementById('affiliations-grid');
  if (!grid) return;

  grid.innerHTML = educationData.affiliations
    .map(
      (org) => `
      <article class="card card-interactive credential-card">
        <div class="credential-top">
          <span class="tag">${org.badge}</span>
        </div>
        <div class="logo-mat">
          <img src="${org.logo}" alt="${org.alt}" loading="lazy" />
        </div>
        <h3>${org.title}</h3>
        <div class="credential-actions">
          <a
            href="${org.url}"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-secondary"
          >
            ${icon('external-link')}
            <span>Official Site</span>
          </a>
        </div>
      </article>`
    )
    .join('');
}

function initCertificateDialog() {
  const dialog = document.getElementById('cert-modal');
  const titleEl = document.getElementById('cert-modal-title');
  const imgEl = document.getElementById('cert-modal-image');
  if (!dialog || !titleEl || !imgEl) return;

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-cert-trigger]');
    if (!trigger) return;

    titleEl.textContent = trigger.dataset.certTitle || 'Certificate Preview';
    imgEl.src = trigger.dataset.certImg || '';
    imgEl.alt = `${titleEl.textContent} (redacted)`;
    dialog.showModal();
  });

  dialog.addEventListener('close', () => {
    dialog.returnValue = '';
  });

  // Progressive enhancement fallback for light-dismiss when `closedby="any"` is unsupported (Safari)
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (event) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderDegrees();
  renderCertifications();
  renderAchievements();
  renderAffiliations();
  initCertificateDialog();
});
