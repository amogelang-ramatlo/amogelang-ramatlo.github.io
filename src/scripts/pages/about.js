/**
 * About page — renders Domain Expertise, categorized Skills from skills.json,
 * and muted-to-brand-color hover Interests grid.
 */

import skillCategories from '../../data/skills.json';
import { icon } from '../icons.js';

const DOMAIN_EXPERTISE = [
  {
    category: 'Finance',
    items: [
      'Business Accounting & Economics',
      'Corporate Finance',
      'Investment & Portfolio Management',
    ],
  },
  {
    category: 'Risk & Actuarial',
    items: [
      'Actuarial Risk Modelling',
      'Credit Risk Analysis',
      'Stress Testing & Scenario Analysis',
    ],
  },
  {
    category: 'Analytics & AI',
    items: [
      'Statistical & Stochastic Modelling',
      'Optimisation Techniques',
      'GenAI & LLM Integration',
    ],
  },
];

const INTERESTS = [
  { title: 'Artificial Intelligence', icon: 'brain', slug: 'ai' },
  { title: 'Machine & Deep Learning', icon: 'code', slug: 'ml' },
  { title: 'Database Management', icon: 'database', slug: 'db' },
  { title: 'Web Development', icon: 'globe', slug: 'web' },
  { title: 'Data Analysis', icon: 'line-chart', slug: 'analysis' },
  { title: 'Report Writing', icon: 'file-text', slug: 'writing' },
  { title: 'Financial Modelling', icon: 'calculator', slug: 'finance' },
  { title: 'Data Visualisation', icon: 'bar-chart', slug: 'viz' },
  { title: 'Investment & Financial Analysis', icon: 'trending-up', slug: 'invest' },
  { title: 'Optimisation Methods', icon: 'sliders', slug: 'opt' },
  { title: 'Cloud Computing', icon: 'cloud', slug: 'cloud' },
  { title: 'Statistical Modelling', icon: 'sigma', slug: 'stats' },
];

function renderDomainExpertise() {
  const container = document.getElementById('domain-expertise');
  if (!container) return;

  container.innerHTML = DOMAIN_EXPERTISE.map(
    (group) => `
      <div class="domain-group">
        <h3 class="domain-title">${group.category}</h3>
        <ul class="domain-items">
          ${group.items.map((item) => `<li>${item}</li>`).join('')}
        </ul>
      </div>`
  ).join('');
}

function renderSkills() {
  const container = document.getElementById('skills-categories');
  if (!container) return;

  container.innerHTML = skillCategories
    .map(
      (group) => `
      <div class="skill-group">
        <div class="skill-group-header">
          <h3 class="skill-group-title">${group.category}</h3>
          <span class="skill-group-count tabular">${group.items.length} technologies</span>
        </div>
        <div class="skill-grid">
          ${group.items
            .map(
              (skill) => `
              <div class="skill-tile">
                <span class="skill-icon-wrap">
                  <img src="${skill.icon}" alt="${skill.name}" width="28" height="28" loading="lazy" />
                </span>
                <span class="skill-name">${skill.name}</span>
              </div>`
            )
            .join('')}
        </div>
      </div>`
    )
    .join('');
}

function renderInterests() {
  const container = document.getElementById('interests-grid');
  if (!container) return;

  container.innerHTML = INTERESTS.map(
    (item) => `
      <div class="interest-card interest-card--${item.slug}">
        <span class="interest-icon">${icon(item.icon)}</span>
        <h3 class="interest-title">${item.title}</h3>
      </div>`
  ).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  renderDomainExpertise();
  renderSkills();
  renderInterests();
});
