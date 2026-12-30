/**
 * About page — renders Work Experience timeline from JSON and token-styled Interests.
 */

import experienceData from '../../data/experience.json';
import { icon } from '../icons.js';

const INTERESTS = [
  { title: 'Artificial Intelligence', icon: 'brain', tone: 'primary' },
  { title: 'Machine & Deep Learning', icon: 'code', tone: 'secondary' },
  { title: 'Database Management', icon: 'database', tone: 'primary' },
  { title: 'Web Development', icon: 'globe', tone: 'secondary' },
  { title: 'Data Analysis', icon: 'line-chart', tone: 'warm' },
  { title: 'Report Writing', icon: 'file-text', tone: 'primary' },
  { title: 'Financial Modelling', icon: 'calculator', tone: 'secondary' },
  { title: 'Data Visualisation', icon: 'bar-chart', tone: 'warm' },
  { title: 'Investment & Financial Analysis', icon: 'trending-up', tone: 'primary' },
  { title: 'Optimisation Methods', icon: 'sliders', tone: 'secondary' },
  { title: 'Cloud Computing', icon: 'cloud', tone: 'primary' },
  { title: 'Statistical Modelling', icon: 'sigma', tone: 'warm' },
];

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
          <div class="card">
            <div class="experience-header">
              <div>
                <h3>${item.role}</h3>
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

function renderInterests() {
  const container = document.getElementById('interests-grid');
  if (!container) return;

  container.innerHTML = INTERESTS.map((item) => {
    const toneClass =
      item.tone === 'secondary'
        ? ' interest-icon--secondary'
        : item.tone === 'warm'
          ? ' interest-icon--warm'
          : '';
    return `
      <div class="card card-interactive interest-card">
        <span class="interest-icon${toneClass}">${icon(item.icon)}</span>
        <h3 class="interest-title">${item.title}</h3>
      </div>`;
  }).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  renderExperience();
  renderInterests();
});
