/**
 * Skills page — renders categorized Languages, Frameworks, and Tools from JSON.
 */

import skillCategories from '../../data/skills.json';

function renderSkills() {
  const container = document.getElementById('skills-container');
  if (!container) return;

  container.innerHTML = skillCategories
    .map(
      (group) => `
      <section class="card skill-category" aria-labelledby="cat-${group.category
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')}">
        <div class="skill-category-header">
          <h2 id="cat-${group.category
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')}" class="skill-category-title">${group.category}</h2>
          <span class="skill-count tabular">${group.items.length} technologies</span>
        </div>
        <div class="skill-grid">
          ${group.items
            .map(
              (skill) => `
              <div class="skill-tile">
                <span class="skill-icon-wrap">
                  <img src="${skill.icon}" alt="${skill.name}" width="32" height="32" loading="lazy" />
                </span>
                <span class="skill-name">${skill.name}</span>
              </div>`
            )
            .join('')}
        </div>
      </section>`
    )
    .join('');
}

document.addEventListener('DOMContentLoaded', renderSkills);
