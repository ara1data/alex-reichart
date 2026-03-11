/* ═══════════════════════════════════════════
   PARTICLE CANVAS
   ═══════════════════════════════════════════ */

class ParticleField {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.mouse = { x: -1000, y: -1000 };
    this.connectionDistance = 120;
    this.mouseRadius = 200;
    this.resize();
    this.init();
    this.bindEvents();
    this.animate();
  }

  resize() {
    this.width = this.canvas.width = window.innerWidth;
    this.height = this.canvas.height = window.innerHeight;
  }

  init() {
    const density = Math.floor((this.width * this.height) / 15000);
    const count = Math.min(density, 120);
    this.particles = [];
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        radius: Math.random() * 1.5 + 0.5,
      });
    }
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      this.resize();
      this.init();
    });

    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
      this.mouse.x = -1000;
      this.mouse.y = -1000;
    });
  }

  animate() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    const isDark = document.documentElement.dataset.theme === 'dark';
    const dotColor = isDark ? 'rgba(255,255,255,' : 'rgba(0,0,0,';
    const lineColor = isDark ? 'rgba(255,255,255,' : 'rgba(0,0,0,';
    const accentColor = isDark ? 'rgba(129,140,248,' : 'rgba(79,70,229,';

    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > this.width) p.vx *= -1;
      if (p.y < 0 || p.y > this.height) p.vy *= -1;

      // Mouse repulsion
      const dx = p.x - this.mouse.x;
      const dy = p.y - this.mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < this.mouseRadius) {
        const force = (this.mouseRadius - dist) / this.mouseRadius;
        p.x += dx * force * 0.02;
        p.y += dy * force * 0.02;
      }

      // Draw particle
      const mouseProximity = dist < this.mouseRadius ? 1 - dist / this.mouseRadius : 0;
      const alpha = 0.15 + mouseProximity * 0.4;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.radius + mouseProximity * 1.5, 0, Math.PI * 2);
      this.ctx.fillStyle = mouseProximity > 0
        ? `${accentColor}${alpha})`
        : `${dotColor}${alpha})`;
      this.ctx.fill();
    }

    // Draw connections
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const a = this.particles[i];
        const b = this.particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < this.connectionDistance) {
          const alpha = (1 - dist / this.connectionDistance) * 0.08;
          this.ctx.beginPath();
          this.ctx.moveTo(a.x, a.y);
          this.ctx.lineTo(b.x, b.y);
          this.ctx.strokeStyle = `${lineColor}${alpha})`;
          this.ctx.lineWidth = 0.5;
          this.ctx.stroke();
        }
      }
    }

    requestAnimationFrame(() => this.animate());
  }
}

/* ═══════════════════════════════════════════
   TEXT SCRAMBLE EFFECT
   ═══════════════════════════════════════════ */

class TextScramble {
  constructor(el) {
    this.el = el;
    this.chars = '!<>-_\\/[]{}—=+*^?#________';
    this.originalText = el.textContent;
    this.frameRequest = null;
  }

  animate() {
    const text = this.originalText;
    const length = text.length;
    let iteration = 0;
    const totalFrames = length + 15;

    const update = () => {
      let output = '';
      for (let i = 0; i < length; i++) {
        if (text[i] === ' ') {
          output += ' ';
        } else if (i < iteration) {
          output += text[i];
        } else {
          output += this.chars[Math.floor(Math.random() * this.chars.length)];
        }
      }
      this.el.textContent = output;
      iteration += 0.8;

      if (iteration < totalFrames) {
        this.frameRequest = requestAnimationFrame(update);
      } else {
        this.el.textContent = text;
      }
    };

    cancelAnimationFrame(this.frameRequest);
    update();
  }
}

/* ═══════════════════════════════════════════
   3D TILT EFFECT
   ═══════════════════════════════════════════ */

function initTilt() {
  const elements = document.querySelectorAll('[data-tilt]');
  elements.forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -4;
      const rotateY = ((x - centerX) / centerX) * 4;

      el.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`;
    });

    el.addEventListener('mouseleave', () => {
      el.style.transform = 'perspective(800px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
    });
  });
}

/* ═══════════════════════════════════════════
   MAGNETIC BUTTONS
   ═══════════════════════════════════════════ */

function initMagnetic() {
  const elements = document.querySelectorAll('[data-magnetic]');
  elements.forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      el.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
    });

    el.addEventListener('mouseleave', () => {
      el.style.transform = 'translate(0, 0)';
    });
  });
}

/* ═══════════════════════════════════════════
   CURSOR GLOW
   ═══════════════════════════════════════════ */

function initCursorGlow() {
  const glow = document.getElementById('cursorGlow');
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;

  window.addEventListener('mousemove', (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
    glow.classList.add('active');
  });

  window.addEventListener('mouseleave', () => {
    glow.classList.remove('active');
  });

  function update() {
    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;
    glow.style.left = `${currentX}px`;
    glow.style.top = `${currentY}px`;
    requestAnimationFrame(update);
  }

  update();
}

/* ═══════════════════════════════════════════
   SCROLL REVEAL & TEXT SCRAMBLE TRIGGERS
   ═══════════════════════════════════════════ */

function initScrollReveal() {
  const revealElements = document.querySelectorAll('[data-reveal]');
  const scrambleElements = document.querySelectorAll('[data-scramble]');

  const scrambleMap = new Map();
  scrambleElements.forEach((el) => {
    scrambleMap.set(el, new TextScramble(el));
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const delay = parseInt(el.dataset.delay || '0', 10);

          setTimeout(() => {
            el.classList.add('revealed');

            if (scrambleMap.has(el)) {
              scrambleMap.get(el).animate();
            }
          }, delay);

          observer.unobserve(el);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );

  revealElements.forEach((el) => observer.observe(el));
  scrambleElements.forEach((el) => observer.observe(el));
}

/* ═══════════════════════════════════════════
   COUNTER ANIMATION
   ═══════════════════════════════════════════ */

function initCounters() {
  const counters = document.querySelectorAll('[data-count]');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.dataset.count, 10);
          let current = 0;
          const increment = target / 40;
          const suffix = '+';

          const step = () => {
            current += increment;
            if (current >= target) {
              el.textContent = target + suffix;
            } else {
              el.textContent = Math.floor(current) + suffix;
              requestAnimationFrame(step);
            }
          };

          step();
          observer.unobserve(el);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((el) => observer.observe(el));
}

/* ═══════════════════════════════════════════
   NAV HIDE ON SCROLL
   ═══════════════════════════════════════════ */

function initNavScroll() {
  const nav = document.getElementById('nav');
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;

    if (currentScroll > lastScroll && currentScroll > 100) {
      nav.classList.add('hidden');
    } else {
      nav.classList.remove('hidden');
    }

    lastScroll = currentScroll;
  });
}

/* ═══════════════════════════════════════════
   THEME TOGGLE
   ═══════════════════════════════════════════ */

function initTheme() {
  const toggle = document.getElementById('themeToggle');
  const stored = localStorage.getItem('theme');

  if (stored) {
    document.documentElement.dataset.theme = stored;
  } else {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.theme = prefersDark ? 'dark' : 'light';
  }

  toggle.addEventListener('click', () => {
    const current = document.documentElement.dataset.theme;
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('theme', next);
  });
}

/* ═══════════════════════════════════════════
   SMOOTH SCROLL
   ═══════════════════════════════════════════ */

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

/* ═══════════════════════════════════════════
   INIT
   ═══════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();

  const canvas = document.getElementById('particleCanvas');
  new ParticleField(canvas);

  initCursorGlow();
  initScrollReveal();
  initCounters();
  initTilt();
  initMagnetic();
  initNavScroll();
  initSmoothScroll();
});
