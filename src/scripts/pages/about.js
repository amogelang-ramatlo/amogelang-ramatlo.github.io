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
  { title: 'Artificial Intelligence', icon: 'brain', tone: 'primary' },
  { title: 'Machine & Deep Learning', icon: 'code', tone: 'secondary' },
  { title: 'Database Management', icon: 'database', tone: 'primary' },
  { title: 'Web Development', icon: 'globe', tone: 'secondary' },
  { title: 'Data Analysis', icon: 'line-chart', tone: 'warm' },
  { title: 'Report Writing', icon: 'file-text', tone: 'primary' },
  { title: 'Financial Modelling', icon: 'calculator', tone: 'secondary' },
  { title: 'Data Visualisation', icon: 'bar-chart', tone: 'highlight' },
  { title: 'Investment & Financial Analysis', icon: 'trending-up', tone: 'primary' },
  { title: 'Optimisation Methods', icon: 'sliders', tone: 'warm' },
  { title: 'Cloud Computing', icon: 'cloud', tone: 'secondary' },
  { title: 'Statistical Modelling', icon: 'sigma', tone: 'highlight' },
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
      <div class="interest-card interest-card--${item.tone}">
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
