/**
 * PORTFOLIO SCRIPT
 * Modules: ThemeManager | SiteManager | TypewriterEffect | ProjectManager | ContactForm
 */

/* ─────────────────────────────────────────────────────────────
   1. THEME MANAGER
   Reads localStorage on every page load. Applies data-theme to
   <html> element and syncs the icon immediately.
   ─────────────────────────────────────────────────────────── */
const ThemeManager = {
    init() {
        // Read saved preference, default to dark
        const saved = localStorage.getItem('theme') || 'dark';
        this.apply(saved, false); // false = don't re-save on initial load

        // Bind toggle button (present on every page)
        const btn = document.getElementById('theme-toggle');
        if (btn) {
            btn.addEventListener('click', () => {
                const current = document.documentElement.getAttribute('data-theme') || 'dark';
                this.apply(current === 'dark' ? 'light' : 'dark', true);
            });
        }
    },

    apply(theme, save = true) {
        document.documentElement.setAttribute('data-theme', theme);
        if (save) localStorage.setItem('theme', theme);

        // Sync icon: in dark mode show ☀ (click to switch to light)
        //            in light mode show 🌙 (click to switch to dark)
        const icon = document.querySelector('#theme-toggle i');
        if (icon) {
            icon.className = theme === 'dark' ? 'bx bx-sun' : 'bx bx-moon';
        }
    }
};


/* ─────────────────────────────────────────────────────────────
   2. SITE MANAGER
   Active nav link • mobile menu close • page-exit transitions
   ─────────────────────────────────────────────────────────── */
const SiteManager = {
    init() {
        this.setActiveLink();
        this.bindMobileClose();
        this.bindPageTransitions();
    },

    setActiveLink() {
        // Determine current page filename, default to index.html
        let page = window.location.pathname.split('/').pop();
        if (!page || page === '') page = 'index.html';

        document.querySelectorAll('.nav-menu .nav-link').forEach(link => {
            const href = link.getAttribute('href') || '';
            const linkPage = href.split('/').pop();
            link.classList.toggle('active', linkPage === page);
        });
    },

    bindMobileClose() {
        // Close mobile overlay when a nav item is tapped
        document.querySelectorAll('#nav-wrapper .nav-menu a').forEach(link => {
            link.addEventListener('click', () => {
                const nav = document.getElementById('nav-wrapper');
                if (!nav) return;
                const instance = bootstrap && bootstrap.Collapse
                    ? bootstrap.Collapse.getInstance(nav)
                    : null;
                if (instance) instance.hide();
            });
        });
    },

    bindPageTransitions() {
        document.querySelectorAll('a[href]').forEach(link => {
            const href = link.getAttribute('href') || '';

            // Skip: external links, anchors, mailto, javascript, non-html
            if (!href.endsWith('.html')) return;
            if (href.startsWith('http') || href.startsWith('//')) return;
            if (href.startsWith('#') || href.startsWith('javascript')) return;
            if (href.startsWith('mailto')) return;

            link.addEventListener('click', function (e) {
                // Skip if already on the target page
                const currentPage = window.location.pathname.split('/').pop() || 'index.html';
                const targetPage  = href.split('/').pop();
                if (currentPage === targetPage) {
                    e.preventDefault(); // Don't reload if clicking current page link
                    return;
                }

                // Add exit animation class but DO NOT preventDefault.
                // This allows native browser navigation and the View Transitions API 
                // to execute reliably without JavaScript setTimeout race conditions.
                document.body.classList.add('page-leaving');
            });
        });
    }
};


/* ─────────────────────────────────────────────────────────────
   3. TYPEWRITER EFFECT
   ─────────────────────────────────────────────────────────── */
class TypewriterEffect {
    constructor(el, words) {
        this.el = el;
        this.words = words;
        this.index = 0;
        this.charIndex = 0;
        this.isDeleting = false;
        this.tick();
    }

    tick() {
        const word = this.words[this.index];

        if (this.isDeleting) {
            this.charIndex--;
        } else {
            this.charIndex++;
        }

        this.el.textContent = word.substring(0, this.charIndex);

        let delay = this.isDeleting ? 45 : 90;

        if (!this.isDeleting && this.charIndex === word.length) {
            delay = 2000;
            this.isDeleting = true;
        } else if (this.isDeleting && this.charIndex === 0) {
            this.isDeleting = false;
            this.index = (this.index + 1) % this.words.length;
            delay = 200;
        }

        setTimeout(() => this.tick(), delay);
    }
}


/* ─────────────────────────────────────────────────────────────
   4. PROJECT MANAGER
   Renders detail view + grid view on projects.html
   ─────────────────────────────────────────────────────────── */
const ProjectManager = {
    data: [
        {
            id: 0,
            shortTitle: "Professional Digital Portfolio",
            title: "Professional Synthesis: A Responsive Portfolio for Data Science and Quantitative Analyst Workflows",
            desc: `A custom-built, responsive web application designed to showcase quantitative research and data science 
            projects. Features a modular JavaScript-driven project filtering system, glass-morphism UI design, and secure 
            serverless contact integration via Web3Forms.`,
            stack: ["HTML5", "CSS3", "JavaScript", "Bootstrap 5", "Web3Forms"],
            status: "Live",
            type: "Web Engineering / UI Design",
            img: "assets/images/preview/home-preview.gif",
            imgThumb: "assets/images/projects/profile-thumb.jpg",
            demoLink: "#",
            githubLink: "https://github.com/amogelang-ramatlo/amogelang-ramatlo.github.io"
        },
        {
            id: 1,
            shortTitle: "Coronavirus Dashboard",
            title: "Visualising Coronavirus Dynamics: An Integrated Spatiotemporal Animation and Interactive Shiny Dashboard",
            desc: `A comprehensive data engineering and visualization project leveraging R to analyze global transmission 
            patterns. Features a high-fidelity spatiotemporal GIF animation capturing viral spread over time, coupled with a 
            fully responsive R Shiny application for data interrogation.`,
            stack: ["R", "Shiny", "Tidyverse"],
            status: "Completed",
            type: "Data Science & Visualisation",
            img: "assets/images/projects/covid-analysis-large.png",
            imgThumb: "assets/images/projects/covid-analysis-thumb.png",
            demoLink: "https://amogelang-ramatlo.shinyapps.io/covid-19-explorer/",
            githubLink: "https://github.com/amogelang-ramatlo/covid-19-explorer"
        },
        {
            id: 2,
            shortTitle: "Medical Cost Classification",
            title: "Predictive Modelling of Medical Cost Volatility: A Comparative Study of SVM and Neural Network Architectures",
            desc: `An advanced classification study focused on predicting medical cost categories from a 1,000-observation 
            dataset. Rigorous EDA followed by SVM and Neural Network implementation, benchmarked with F1 Score, AUROC, and AUPRC.`,
            stack: ["SVM", "Neural Networks", "LaTeX", "R", "Tidyverse"],
            status: "Completed",
            type: "Machine Learning / Statistical Research",
            img: "assets/images/projects/medical-costs-large.png",
            imgThumb: "assets/images/projects/medical-costs-thumb.png",
            demoLink: "assets/docs/predict-medical-costs.pdf",
            githubLink: "https://github.com/amogelang-ramatlo/med-cost-benchmarking"
        }
    ],

    // Initialise only when the required elements exist
    init() {
        if (!document.getElementById('project-selector-list')) return;
        if (!document.getElementById('project-grid-list')) return;

        this.renderAll();
        this.bindEvents();
        this.loadDetail(0);

        // Default to detail view (list on left, panel on right)
        this.switchView('detail');
    },

    badge(s) {
        return `<span class="tech-badge">${s}</span>`;
    },

    statusBadge(s) {
        const cls = s === 'Completed' ? 'status-completed' : 'status-progress';
        return `<span class="status-badge ${cls}">${s}</span>`;
    },

    isCurrentPage(link) {
        return link === '#' ||
            link === window.location.href ||
            link === window.location.origin + window.location.pathname;
    },

    renderAll() {
        const sel  = document.getElementById('project-selector-list');
        const grid = document.getElementById('project-grid-list');
        if (!sel || !grid) return;

        // ── Selector (left panel of detail view) ──
        sel.innerHTML = this.data.map(p => `
            <div class="project-tile" data-id="${p.id}">
                <img src="${p.imgThumb}" alt="${p.shortTitle}" class="tile-img" onerror="this.style.display='none'">
                <div class="tile-info">
                    <h5>${p.shortTitle}</h5>
                    <div class="tile-badges">${p.stack.slice(0, 2).map(s => this.badge(s)).join('')}</div>
                </div>
            </div>`).join('');

        // ── Grid view ──
        grid.innerHTML = this.data.map(p => `
            <div class="col-lg-4 col-md-6 col-12 mb-4">
                <div class="project-card">
                    <div class="card-img-wrapper">
                        <img src="${p.img}" alt="${p.shortTitle}" loading="lazy" onerror="this.style.display='none'">
                    </div>
                    <div class="card-body">
                        <div class="title-status-group">
                            <div class="badge-wrapper">${this.statusBadge(p.status)}</div>
                            <h4>${p.title}</h4>
                            <p class="card-description">${p.desc}</p>
                        </div>
                        <div class="card-footer-content">
                            <div class="tech-badge-container">
                                ${p.stack.slice(0, 3).map(s => this.badge(s)).join('')}
                            </div>
                            <div class="action-btns">
                                ${this.isCurrentPage(p.demoLink)
                                    ? `<span class="btn-project btn-disabled" data-tooltip="You are viewing this site">
                                           <i class="bx bx-check-circle"></i> Live
                                       </span>`
                                    : `<a href="${p.demoLink}" target="_blank" rel="noopener" class="btn-project">
                                           <i class="bx ${p.id === 2 ? 'bx-file-blank' : 'bx-link-external'}"></i>
                                           ${p.id === 2 ? 'Report' : 'Live'}
                                       </a>`}
                                <a href="${p.githubLink}" target="_blank" rel="noopener" class="btn-project">
                                    <i class="bx bxl-github"></i> GitHub
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>`).join('');
    },

    loadDetail(id) {
        const p = this.data[id];
        if (!p) return;

        // Update active tile
        document.querySelectorAll('.project-tile').forEach(t =>
            t.classList.toggle('active', parseInt(t.dataset.id) === id));

        const panel = document.getElementById('project-detail-panel');
        if (!panel) return;

        // Trigger re-animation
        panel.style.animation = 'none';
        void panel.offsetHeight; // force reflow
        panel.style.animation = null;

        const demoBtn = this.isCurrentPage(p.demoLink)
            ? `<span class="btn-project btn-disabled" data-tooltip="You are viewing this site">
                   <i class="bx bx-check-circle"></i> Live
               </span>`
            : `<a href="${p.demoLink}" target="_blank" rel="noopener" class="btn-project">
                   <i class="bx ${p.id === 2 ? 'bx-file-blank' : 'bx-link-external'}"></i>
                   ${p.id === 2 ? 'View Report' : 'Live Demo'}
               </a>`;

        panel.innerHTML = `
            <img src="${p.img}" alt="${p.title}" class="detail-main-img" onerror="this.style.display='none'">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                <h3 style="color:var(--accent);font-size:1.1rem;line-height:1.3;margin:0;">${p.title}</h3>
                <div style="flex-shrink:0;">${this.statusBadge(p.status)}</div>
            </div>
            <p style="font-size:0.78rem;color:var(--text-faint);text-transform:uppercase;letter-spacing:0.08em;margin-bottom:12px;">${p.type}</p>
            <div style="margin-bottom:14px;">${p.stack.map(s => this.badge(s)).join('')}</div>
            <p style="font-size:0.9rem;color:var(--text-muted);line-height:1.65;font-style:italic;">${p.desc}</p>
            <div class="action-btns">
                ${demoBtn}
                <a href="${p.githubLink}" target="_blank" rel="noopener" class="btn-project">
                    <i class="bx bxl-github"></i> GitHub
                </a>
            </div>`;
    },

    bindEvents() {
        // Tile clicks in selector list
        const selList = document.getElementById('project-selector-list');
        if (selList) {
            selList.addEventListener('click', e => {
                const tile = e.target.closest('.project-tile');
                if (tile) this.loadDetail(parseInt(tile.dataset.id));
            });
        }

        // View toggle buttons
        const btnDetail = document.getElementById('btn-detail');
        const btnGrid   = document.getElementById('btn-grid');
        if (btnDetail) btnDetail.addEventListener('click', () => this.switchView('detail'));
        if (btnGrid)   btnGrid.addEventListener('click',   () => this.switchView('grid'));
    },

    switchView(view) {
        const isDetail = view === 'detail';
        const btnDetail = document.getElementById('btn-detail');
        const btnGrid   = document.getElementById('btn-grid');
        const viewDetail = document.getElementById('view-detail');
        const viewGrid   = document.getElementById('view-grid');

        if (btnDetail) btnDetail.classList.toggle('active', isDetail);
        if (btnGrid)   btnGrid.classList.toggle('active', !isDetail);
        if (viewDetail) viewDetail.classList.toggle('active-view', isDetail);
        if (viewGrid)   viewGrid.classList.toggle('active-view', !isDetail);
    }
};


/* ─────────────────────────────────────────────────────────────
   5. CONTACT FORM — email is optional
   ─────────────────────────────────────────────────────────── */
const ContactForm = {
    init() {
        const form    = document.getElementById('contact-form');
        if (!form) return;

        const status  = document.getElementById('form-status');
        const btn     = document.getElementById('submit-btn');
        const btnText = document.getElementById('btn-text');
        const btnIcon = document.getElementById('btn-icon');

        form.addEventListener('submit', async e => {
            e.preventDefault();
            btn.disabled = true;
            btnText.textContent = 'Sending…';
            btnIcon.className = 'bx bx-loader-alt bx-spin';
            if (status) { status.style.display = 'none'; status.className = 'mt-4 text-center'; }

            try {
                const res  = await fetch('https://api.web3forms.com/submit', {
                    method: 'POST',
                    body: new FormData(form)
                });
                const data = await res.json();
                if (res.status === 200) {
                    status.textContent = "Message sent! I'll get back to you soon.";
                    status.classList.add('status-success');
                    form.reset();
                } else {
                    status.textContent = data.message || 'Something went wrong. Please try again.';
                    status.classList.add('status-error');
                }
            } catch {
                status.textContent = 'Network error. Please check your connection and try again.';
                status.classList.add('status-error');
            } finally {
                if (status) status.style.display = 'block';
                btn.disabled = false;
                btnText.textContent = 'Send Message';
                btnIcon.className = 'bx bx-paper-plane';
            }
        });
    }
};


/* ─────────────────────────────────────────────────────────────
   6. CERT MODAL
   ─────────────────────────────────────────────────────────── */
function initCertModal() {
    const modal = document.getElementById('certModal');
    if (!modal) return;
    modal.addEventListener('show.bs.modal', e => {
        const btn = e.relatedTarget;
        if (!btn) return;
        const titleEl = modal.querySelector('.modal-title');
        const imgEl   = modal.querySelector('#modalCertImage');
        if (titleEl) titleEl.textContent = btn.dataset.certTitle || '';
        if (imgEl)   imgEl.src = btn.dataset.certImg || '';
    });
}


/* ─────────────────────────────────────────────────────────────
   7. FORCE DOWNLOAD (resume.html)
   ─────────────────────────────────────────────────────────── */
async function forceDownload(url, filename) {
    try {
        const res  = await fetch(url);
        if (!res.ok) throw new Error('fetch failed');
        const blob = await res.blob();
        const burl = URL.createObjectURL(blob);
        const a = Object.assign(document.createElement('a'), { href: burl, download: filename });
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { URL.revokeObjectURL(burl); a.remove(); }, 100);
    } catch {
        const a = Object.assign(document.createElement('a'), { href: url, download: filename, target: '_blank' });
        a.click();
    }
}


/* ─────────────────────────────────────────────────────────────
   8. PARTICLE NETWORK (Subtle homepage background)
   ─────────────────────────────────────────────────────────── */
const ParticleNetwork = {
    init() {
        this.canvas = document.getElementById('bg-canvas');
        if (!this.canvas) return;
        
        // Respect reduced motion preference
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }

        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.resize();
        this.initParticles();
        this.animate();
        this.canvas.style.opacity = 1;

        window.addEventListener('resize', () => {
            this.resize();
            this.initParticles();
        });
    },

    resize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
    },

    initParticles() {
        this.particles = [];
        // Sparse particles based on screen size to remain lightweight
        const numParticles = Math.floor((this.width * this.height) / 25000); 
        const maxParticles = Math.min(numParticles, 60);

        for (let i = 0; i < maxParticles; i++) {
            this.particles.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                vx: (Math.random() - 0.5) * 0.4,
                vy: (Math.random() - 0.5) * 0.4,
                radius: Math.random() * 1.5 + 0.5
            });
        }
    },

    getThemeColors() {
        const theme = document.documentElement.getAttribute('data-theme') || 'dark';
        if (theme === 'dark') {
            return {
                node: 'rgba(34, 211, 238, 0.25)',
                line: 'rgba(6, 182, 212, 0.12)' // Cyan accent color
            };
        } else {
            return {
                node: 'rgba(2, 132, 199, 0.18)',
                line: 'rgba(2, 132, 199, 0.08)' // Vibrant azure
            };
        }
    },

    animate() {
        requestAnimationFrame(() => this.animate());
        this.ctx.clearRect(0, 0, this.width, this.height);

        const colors = this.getThemeColors();
        const connectDistance = 120;

        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;

            // Bounce off edges smoothly
            if (p.x < 0 || p.x > this.width) p.vx *= -1;
            if (p.y < 0 || p.y > this.height) p.vy *= -1;

            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = colors.node;
            this.ctx.fill();

            for (let j = i + 1; j < this.particles.length; j++) {
                const p2 = this.particles[j];
                const dx = p.x - p2.x;
                const dy = p.y - p2.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < connectDistance) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(p.x, p.y);
                    this.ctx.lineTo(p2.x, p2.y);
                    // Fade line out as it reaches connectDistance
                    this.ctx.strokeStyle = colors.line.replace('0.12)', `${0.12 * (1 - dist/connectDistance)})`).replace('0.08)', `${0.08 * (1 - dist/connectDistance)})`);
                    this.ctx.lineWidth = 0.8;
                    this.ctx.stroke();
                }
            }
        }
    }
};


/* ─────────────────────────────────────────────────────────────
   INIT — runs on every page
   ─────────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
    ThemeManager.init();
    SiteManager.init();
    ContactForm.init();
    ProjectManager.init();
    initCertModal();
    ParticleNetwork.init();

    // Typewriter — home page only (selector is safe on other pages too)
    const tw = document.querySelector('.typewriter');
    if (tw) {
        new TypewriterEffect(tw, [
            'Data Scientist',
            'Quantitative Analyst',
            'AI/ML Engineer',
            'Data Analyst'
        ]);
    }
});