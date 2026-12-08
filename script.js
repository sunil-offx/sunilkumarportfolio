/**
 * SUNILKUMAR B — Portfolio Interactive Logic & Micro-Animations
 * Neural Network Canvas, Terminal Simulator, 3D Card Tilt, Theme Engine
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide icons if available
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Clear any existing stored theme to ensure clean default palette
  try {
    localStorage.removeItem('portfolio-theme');
    document.documentElement.removeAttribute('data-theme');
  } catch (e) {}

  /* =========================================================
     2. NAVBAR SCROLL EFFECT & MOBILE MENU
     ========================================================= */
  const navbar = document.querySelector('.navbar');
  const mobileToggle = document.getElementById('mobile-toggle');
  const navMenu = document.getElementById('nav-menu');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('mobile-open');
    });

    // Close menu when clicking nav links
    navMenu.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('mobile-open');
      });
    });
  }

  /* =========================================================
     3. DYNAMIC TYPEWRITER EFFECT
     ========================================================= */
  const typedTarget = document.getElementById('hero-typed-role');
  if (typedTarget) {
    const roles = [
      'AI & ML Engineer',
      'RAG & LLM Pipeline Architect',
      'Computer Vision Researcher',
      'Founder @ ORBIS Freelancing',
      'Microservices & MLOps Developer'
    ];
    let roleIdx = 0;
    let charIdx = 0;
    let isDeleting = false;
    let typingSpeed = 100;

    function typeLoop() {
      const currentRole = roles[roleIdx];
      if (isDeleting) {
        typedTarget.textContent = currentRole.substring(0, charIdx - 1);
        charIdx--;
        typingSpeed = 40;
      } else {
        typedTarget.textContent = currentRole.substring(0, charIdx + 1);
        charIdx++;
        typingSpeed = 90;
      }

      if (!isDeleting && charIdx === currentRole.length) {
        typingSpeed = 2200; // Pause at end of word
        isDeleting = true;
      } else if (isDeleting && charIdx === 0) {
        isDeleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
        typingSpeed = 400; // Pause before starting new word
      }

      setTimeout(typeLoop, typingSpeed);
    }

    typeLoop();
  }

  /* =========================================================
     4. PORTRAIT CARD (STATIC)
     ========================================================= */
  // Portrait card configured as static (3D tilt disabled)

  /* =========================================================
     5. NEURAL NETWORK PARTICLE CANVAS
     ========================================================= */
  const canvas = document.getElementById('neural-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width, height;
    let particles = [];
    let mouse = { x: null, y: null, radius: 150 };

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initParticles();
    }

    function getParticleColor() {
      const style = getComputedStyle(document.documentElement);
      const primaryRgb = style.getPropertyValue('--primary-rgb').trim() || '205, 127, 50';
      const accentRgb = style.getPropertyValue('--accent-rgb').trim() || '226, 228, 233';
      return { primaryRgb, accentRgb };
    }

    let colors = getParticleColor();
    window.updateCanvasColors = () => {
      colors = getParticleColor();
    };

    class Particle {
      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.85;
        this.vy = (Math.random() - 0.5) * 0.85;
        this.radius = Math.random() * 2 + 1.2;
        this.isAccent = Math.random() > 0.65;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > width) this.vx *= -1;
        if (this.y < 0 || this.y > height) this.vy *= -1;

        // Mouse interaction
        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < mouse.radius) {
            const force = (mouse.radius - dist) / mouse.radius;
            this.x -= dx * force * 0.03;
            this.y -= dy * force * 0.03;
          }
        }
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        const rgb = this.isAccent ? colors.accentRgb : colors.primaryRgb;
        ctx.fillStyle = `rgba(${rgb}, 0.65)`;
        ctx.fill();
      }
    }

    function initParticles() {
      particles = [];
      const particleCount = Math.min(Math.floor((width * height) / 16000), 75);
      for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
      }
    }

    function connectParticles() {
      const maxDistance = 140;
      for (let a = 0; a < particles.length; a++) {
        for (let b = a + 1; b < particles.length; b++) {
          const dx = particles[a].x - particles[b].x;
          const dy = particles[a].y - particles[b].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDistance) {
            const opacity = (1 - dist / maxDistance) * 0.22;
            ctx.beginPath();
            ctx.moveTo(particles[a].x, particles[a].y);
            ctx.lineTo(particles[b].x, particles[b].y);
            ctx.strokeStyle = `rgba(${colors.primaryRgb}, ${opacity})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      // Connect to mouse if nearby
      if (mouse.x !== null && mouse.y !== null) {
        for (let i = 0; i < particles.length; i++) {
          const dx = mouse.x - particles[i].x;
          const dy = mouse.y - particles[i].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < mouse.radius) {
            const opacity = (1 - dist / mouse.radius) * 0.45;
            ctx.beginPath();
            ctx.moveTo(mouse.x, mouse.y);
            ctx.lineTo(particles[i].x, particles[i].y);
            ctx.strokeStyle = `rgba(${colors.accentRgb}, ${opacity})`;
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
        }
      }
    }

    function animate() {
      ctx.clearRect(0, 0, width, height);
      particles.forEach(p => {
        p.update();
        p.draw();
      });
      connectParticles();
      requestAnimationFrame(animate);
    }

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });
    window.addEventListener('mouseleave', () => {
      mouse.x = null;
      mouse.y = null;
    });

    resize();
    animate();
  }



  /* =========================================================
     7. EXPERIENCE & EDUCATION TABS
     ========================================================= */
  const expTabBtns = document.querySelectorAll('.exp-tab-btn');
  const experienceTimeline = document.getElementById('experience-timeline');
  const educationTimeline = document.getElementById('education-timeline');

  expTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      expTabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const target = btn.getAttribute('data-target');
      if (target === 'education') {
        experienceTimeline.style.display = 'none';
        educationTimeline.style.display = 'block';
      } else {
        experienceTimeline.style.display = 'block';
        educationTimeline.style.display = 'none';
      }

      if (window.updateTimelineTrain) {
        window.requestAnimationFrame(window.updateTimelineTrain);
      }
    });
  });

  /* =========================================================
     7.5 TIMELINE TRAIN FLOW & CHECKPOINT GLOW CONTROLLER
     ========================================================= */
  function initTimelineTrain() {
    const timelineViews = document.querySelectorAll('.timeline-view');

    function updateTrainProgress() {
      const activeTimeline = Array.from(timelineViews).find(
        view => getComputedStyle(view).display !== 'none'
      );
      if (!activeTimeline) return;

      const progressLine = activeTimeline.querySelector('.timeline-progress-line');
      const trainHead = activeTimeline.querySelector('.timeline-train-head');
      const cards = activeTimeline.querySelectorAll('.timeline-card');
      if (!progressLine || !cards.length) return;

      const rect = activeTimeline.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const timelineTotalHeight = activeTimeline.offsetHeight;

      // Trigger line positioned at ~58% of viewport height
      const triggerY = windowHeight * 0.58;
      const currentScrollY = triggerY - rect.top;

      // Train flows smoothly all the way to the end of the line
      let targetProgress = 0;
      if (currentScrollY > 0) {
        targetProgress = Math.min(currentScrollY, timelineTotalHeight);
      }

      progressLine.style.height = `${Math.max(0, targetProgress)}px`;

      // Glowing train engine bead stays active all the way to the end of the line
      if (trainHead) {
        if (targetProgress > 6) {
          trainHead.style.opacity = '1';
        } else {
          trainHead.style.opacity = '0';
        }
      }

      // Each checkpoint ONLY glows when the train physically reaches it
      cards.forEach((card) => {
        const dot = card.querySelector('.timeline-dot');
        if (!dot) return;

        const dotCenter = card.offsetTop + dot.offsetTop + (dot.offsetHeight / 2);

        // Has the train reached this checkpoint?
        if (targetProgress >= dotCenter - 6) {
          dot.classList.add('reached');

          // If the train is currently arriving or passing through this checkpoint
          const isTrainAtCheckpoint = Math.abs(targetProgress - dotCenter) <= 45;
          if (isTrainAtCheckpoint) {
            dot.classList.add('active');
            card.classList.add('active-checkpoint');
          } else {
            dot.classList.remove('active');
            card.classList.remove('active-checkpoint');
          }
        } else {
          // Train has not reached this checkpoint yet: no glow
          dot.classList.remove('reached', 'active');
          card.classList.remove('active-checkpoint');
        }
      });
    }

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateTrainProgress();
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });

    window.addEventListener('resize', () => {
      window.requestAnimationFrame(updateTrainProgress);
    });

    window.updateTimelineTrain = updateTrainProgress;
    setTimeout(updateTrainProgress, 100);
  }

  initTimelineTrain();

  /* =========================================================
     8. PROJECT FILTERING
     ========================================================= */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card-wrap');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filterValue === 'all' || category === filterValue || category.includes(filterValue)) {
          card.style.display = 'block';
          card.style.animation = 'fadeIn 0.35s ease forwards';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  /* =========================================================
     9. PROJECT ARCHITECTURE DEEP-DIVE MODAL
     ========================================================= */
  const projectModal = document.getElementById('project-modal');
  const projectModalTitle = document.getElementById('project-modal-title');
  const projectModalContent = document.getElementById('project-modal-content');
  const projectModalClose = document.getElementById('project-modal-close');

  const projectDetailsMap = {
    'brain-tumor-mri': {
      title: 'Brain Tumor Analyzing System (MRI Scan)',
      badge: 'Computer Vision & Medical AI',
      content: `
        <div style="display:flex; flex-direction:column; gap:1.2rem;">
          <p>An end-to-end deep learning pipeline for automated analysis of brain MRI scans, assisting in tumor screening, multi-class classification, and interpretable region localization.</p>
          <div style="background:rgba(255,255,255,0.04); padding:1rem; border-radius:10px; border:1px solid rgba(255,255,255,0.08);">
            <h4 style="color:var(--primary); margin-bottom:0.4rem;">System Architecture &amp; Pipeline:</h4>
            <ul style="padding-left:1.2rem; color:var(--text-secondary); line-height:1.6;">
              <li><strong>MRI Preprocessing:</strong> Skull-region cropping, contrast normalization, noise filtering, and slice resizing via OpenCV &amp; NumPy.</li>
              <li><strong>Deep Learning Classifier:</strong> Convolutional Neural Network (CNN) with transfer learning to classify MRI scans across tumor types (Glioma, Meningioma, Pituitary, and No Tumor).</li>
              <li><strong>Explainability (XAI):</strong> Grad-CAM activation heatmaps highlighting suspicious tumor regions on MRI slices for clinical interpretability.</li>
              <li><strong>Inference Interface:</strong> Interactive upload and diagnostic report workflow displaying predicted class confidence and overlay visualizations.</li>
            </ul>
          </div>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            <span class="tech-tag">Python</span>
            <span class="tech-tag">Deep Learning</span>
            <span class="tech-tag">CNN</span>
            <span class="tech-tag">OpenCV</span>
            <span class="tech-tag">Grad-CAM</span>
            <span class="tech-tag">Medical Imaging</span>
          </div>
        </div>
      `
    },
    'voter-verifier': {
      title: 'Voter Identity Verifier System',
      badge: 'Computer Vision & Microservices',
      content: `
        <div style="display:flex; flex-direction:column; gap:1.2rem;">
          <p>A mission-critical Dockerized verification microservice engineered to automate voter photo identification and cross-matching with election identity cards.</p>
          <div style="background:rgba(255,255,255,0.04); padding:1rem; border-radius:10px; border:1px solid rgba(255,255,255,0.08);">
            <h4 style="color:var(--accent); margin-bottom:0.4rem;">Architectural Highlights:</h4>
            <ul style="padding-left:1.2rem; color:var(--text-secondary); line-height:1.6;">
              <li><strong>Face Matching:</strong> Fine-tuned ResNet-50 CNN architecture extracting deep facial feature embeddings for cosine verification.</li>
              <li><strong>OCR Document Ingestion:</strong> Optical Character Recognition extracting alphanumeric epic numbers and voter names.</li>
              <li><strong>Storage & Delivery:</strong> Integrated AWS S3 for secure temporal tokenized image storage.</li>
              <li><strong>Impact:</strong> Achieved ~94% verification matching accuracy and reduced human manual verification cycle time by ~70%.</li>
            </ul>
          </div>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            <span class="tech-tag">ResNet-50</span>
            <span class="tech-tag">OpenCV</span>
            <span class="tech-tag">Docker</span>
            <span class="tech-tag">AWS S3</span>
            <span class="tech-tag">REST API</span>
            <span class="tech-tag">Python</span>
          </div>
        </div>
      `
    },
    'rag-system': {
      title: 'Personalized RAG System',
      badge: 'Generative AI & LLM Systems',
      content: `
        <div style="display:flex; flex-direction:column; gap:1.2rem;">
          <p>An enterprise-grade Retrieval-Augmented Generation pipeline built to ingest complex multi-document corpora and generate grounded, hallucination-resistant responses.</p>
          <div style="background:rgba(255,255,255,0.04); padding:1rem; border-radius:10px; border:1px solid rgba(255,255,255,0.08);">
            <h4 style="color:var(--primary); margin-bottom:0.4rem;">Pipeline Specifications:</h4>
            <ul style="padding-left:1.2rem; color:var(--text-secondary); line-height:1.6;">
              <li><strong>Document Ingestion:</strong> Multi-threaded document parsing with configurable chunk boundaries and overlap windows.</li>
              <li><strong>Vector Store:</strong> FAISS indexing utilizing fast vector search to retrieve top-k semantic nodes in low double-digit milliseconds.</li>
              <li><strong>Prompt Synthesis:</strong> Controllable prompt engineering templates ensuring strict fidelity to source material.</li>
              <li><strong>Interface:</strong> Microservice exposed via REST API with a companion evaluation dashboard.</li>
            </ul>
          </div>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            <span class="tech-tag">RAG</span>
            <span class="tech-tag">FAISS</span>
            <span class="tech-tag">Python</span>
            <span class="tech-tag">Prompt Engineering</span>
            <span class="tech-tag">FastAPI</span>
            <span class="tech-tag">NLP</span>
          </div>
        </div>
      `
    },
    'velan-pannai': {
      title: 'Velan Pannai E-Commerce Platform',
      badge: 'Full-Stack Engineering',
      content: `
        <div style="display:flex; flex-direction:column; gap:1.2rem;">
          <p>A direct-to-consumer digital commerce platform engineered for an authentic farm-to-doorstep dairy business specializing in organic milk and ghee.</p>
          <div style="background:rgba(255,255,255,0.04); padding:1rem; border-radius:10px; border:1px solid rgba(255,255,255,0.08);">
            <h4 style="color:var(--accent); margin-bottom:0.4rem;">Key Features & Architecture:</h4>
            <ul style="padding-left:1.2rem; color:var(--text-secondary); line-height:1.6;">
              <li><strong>Catalog & Cart:</strong> Dynamic inventory and cart state persistence with instantaneous item recalculations.</li>
              <li><strong>Checkout Flow:</strong> Multi-step user checkout with automated delivery scheduling for recurring fresh milk runs.</li>
              <li><strong>Admin Management:</strong> Order fulfillment tracker and customer receipt dispatch.</li>
            </ul>
          </div>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            <span class="tech-tag">JavaScript</span>
            <span class="tech-tag">CSS3 / Responsive</span>
            <span class="tech-tag">Node.js</span>
            <span class="tech-tag">E-Commerce Flow</span>
          </div>
        </div>
      `
    }
  };

  function openProjectModalById(projId) {
    const details = projectDetailsMap[projId];
    if (details && projectModal) {
      projectModalTitle.innerHTML = `${details.title} <span class="project-category-badge badge-ai" style="margin-left:0.6rem; font-size:0.75rem;">${details.badge}</span>`;
      projectModalContent.innerHTML = details.content;
      projectModal.classList.add('open');
      if (window.lucide) window.lucide.createIcons();
    }
  }

  // Allow clicking anywhere inside the project card to view architecture details
  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      const projId = card.getAttribute('data-project') || card.querySelector('[data-project]')?.getAttribute('data-project');
      if (projId) {
        openProjectModalById(projId);
      }
    });

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        if (e.target.closest('a')) return;
        e.preventDefault();
        const projId = card.getAttribute('data-project') || card.querySelector('[data-project]')?.getAttribute('data-project');
        if (projId) {
          openProjectModalById(projId);
        }
      }
    });
  });

  document.querySelectorAll('.open-project-details').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const projId = btn.getAttribute('data-project');
      if (projId) {
        openProjectModalById(projId);
      }
    });
  });

  if (projectModalClose) {
    projectModalClose.addEventListener('click', () => {
      projectModal.classList.remove('open');
    });
  }

  /* =========================================================
     10. RESUME MODAL & VIEWER
     ========================================================= */
  const resumeModal = document.getElementById('resume-modal');
  const resumeModalClose = document.getElementById('resume-modal-close');
  const openResumeBtns = document.querySelectorAll('.open-resume-btn');

  function openResumeModal() {
    if (resumeModal) {
      resumeModal.classList.add('open');
    }
  }

  openResumeBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openResumeModal();
    });
  });

  if (resumeModalClose) {
    resumeModalClose.addEventListener('click', () => {
      resumeModal.classList.remove('open');
    });
  }

  // Close modals on backdrop click
  window.addEventListener('click', (e) => {
    if (e.target === projectModal) projectModal.classList.remove('open');
    if (e.target === resumeModal) resumeModal.classList.remove('open');
  });

  // Close modals on ESC
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (projectModal) projectModal.classList.remove('open');
      if (resumeModal) resumeModal.classList.remove('open');
    }
  });

  /* =========================================================
     11. CLIPBOARD COPY & TOAST NOTIFICATIONS
     ========================================================= */
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const copyText = btn.getAttribute('data-copy');
      if (copyText) {
        navigator.clipboard.writeText(copyText).then(() => {
          showToast(`Copied "${copyText}" to clipboard!`);
        }).catch(() => {
          showToast('Failed to copy to clipboard');
        });
      }
    });
  });

  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast('Thank you, Sunil has received your message!');
      contactForm.reset();
    });
  }

  function showToast(message) {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
      <i data-lucide="check-circle-2" style="color: var(--primary); width: 18px; height: 18px;"></i>
      <span>${message}</span>
    `;
    container.appendChild(toast);
    if (window.lucide) window.lucide.createIcons();

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }
});
