/**
 * Education page — renders centered Degrees, corner-ribbon Certifications
 * (with native <dialog> redacted preview), and Professional Affiliations.
 */

import educationData from '../../data/education.json';
import { icon } from '../icons.js';

function renderDegrees() {
  const grid = document.getElementById('degrees-grid');
  if (!grid) return;

  grid.innerHTML = educationData.degrees
    .map(
      (deg, idx) => `
      <article class="edu-card">
        <div class="edu-logo-wrap">
          <img
            src="${deg.logo}"
            alt="${deg.alt}"
            width="73"
            height="116"
            ${idx === 0 ? 'fetchpriority="high"' : ''}
            decoding="async"
          />
        </div>
        <h2 class="edu-degree">${deg.degree}</h2>
        <p class="edu-institution">${deg.institution}</p>
        <time class="edu-period tabular">${deg.period}</time>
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
    .map((cert) => {
      const hasPreview = Boolean(cert.previewImg);
      const noteHtml = hasPreview
        ? `<p class="credential-note">
            ${icon('lock')}
            <span>Preview available (sensitive info hidden)</span>
          </p>`
        : `<p class="credential-note credential-note--verified">
            ${icon('shield')}
            <span>Verified credential &middot; Exam ${cert.code}</span>
          </p>`;

      const footerHtml = hasPreview
        ? `<button
            type="button"
            class="credential-action"
            data-cert-trigger
            data-cert-title="${cert.fullTitle}"
            data-cert-img="${cert.previewImg}"
          >
            <span class="credential-action-circle">${icon('zoom-in')}</span>
            <span>Preview</span>
          </button>`
        : `<span class="credential-status tabular">
            <span class="credential-action-circle credential-action-circle--teal">${icon('check')}</span>
            <span>Issued ${cert.year}</span>
          </span>`;

      return `
      <article class="credential-card">
        <span class="corner-ribbon corner-ribbon--cert">${cert.badge}</span>
        <div class="credential-logo-mat">
          <img src="${cert.logo}" alt="${cert.alt}" loading="lazy" decoding="async" />
        </div>
        <h4 class="credential-title">${cert.title}</h4>
        ${noteHtml}
        <div class="credential-footer">
          ${footerHtml}
        </div>
      </article>`;
    })
    .join('');
}

function renderAffiliations() {
  const grid = document.getElementById('affiliations-grid');
  if (!grid) return;

  grid.innerHTML = educationData.affiliations
    .map(
      (org) => `
      <article class="credential-card">
        <span class="corner-ribbon corner-ribbon--member">${org.badge}</span>
        <div class="credential-logo-mat">
          <img src="${org.logo}" alt="${org.alt}" loading="lazy" decoding="async" />
        </div>
        <h4 class="credential-title">${org.title}</h4>
        <div class="credential-footer">
          <a
            href="${org.url}"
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
  renderAffiliations();
  initCertificateDialog();
});
