/**
 * Home page script — accessible role typewriter respecting prefers-reduced-motion.
 */

const ROLES = [
  'AI & Data Associate',
  'Data Scientist',
  'Quantitative Analyst',
  'AI/ML Engineer',
];

function initTypewriter() {
  const target = document.getElementById('role-typewriter');
  if (!target) return;

  // Respect reduced-motion preference by rendering a crisp static title
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    target.textContent = ROLES[0];
    return;
  }

  let wordIdx = 0;
  let charIdx = ROLES[0].length;
  let isDeleting = false;

  target.textContent = ROLES[0];

  const tick = () => {
    const word = ROLES[wordIdx];

    if (isDeleting) {
      charIdx -= 1;
    } else {
      charIdx += 1;
    }

    target.textContent = word.slice(0, charIdx);

    let delay = isDeleting ? 42 : 80;

    if (!isDeleting && charIdx === word.length) {
      delay = 2200;
      isDeleting = true;
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      wordIdx = (wordIdx + 1) % ROLES.length;
      delay = 260;
    }

    window.setTimeout(tick, delay);
  };

  window.setTimeout(() => {
    isDeleting = true;
    tick();
  }, 2200);
}

document.addEventListener('DOMContentLoaded', initTypewriter);
