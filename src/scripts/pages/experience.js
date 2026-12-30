/**
 * Experience page — renders chronological work history from experience.json.
 */

import experienceData from '../../data/experience.json';

function renderExperience() {
  const container = document.getElementById('experience-timeline');
  if (!container) return;

  container.innerHTML = experienceData
    .map((item) => {
      const currentClass = item.current ? ' timeline-item--current' : '';
      const statusBadge = item.current
        ? '<span class="status-pill status-pill--live">Current</span>'
        : '';

      const summaryHtml = item.summary
        ? `<p class="experience-summary prose">${item.summary}</p>`
        : '';

      const bulletsHtml = item.highlights?.length
        ? `<ul class="experience-bullets prose">${item.highlights
            .map((b) => `<li>${b}</li>`)
            .join('')}</ul>`
        : '';

      const tagsHtml = item.tags?.length
        ? `<div class="tag-list">${item.tags
            .map((t) => `<span class="tag">${t}</span>`)
            .join('')}</div>`
        : '';

      return `
        <article class="timeline-item${currentClass}">
          <div class="experience-card">
            <div class="experience-header">
              <div>
                <h2 class="experience-role">${item.role}</h2>
                <p class="experience-org">${item.organisation}</p>
              </div>
              <div class="experience-meta">
                ${statusBadge}
                <time class="experience-period tabular">${item.period}</time>
              </div>
            </div>
            ${summaryHtml}
            ${bulletsHtml}
            ${tagsHtml}
          </div>
        </article>`;
    })
    .join('');
}

document.addEventListener('DOMContentLoaded', renderExperience);
