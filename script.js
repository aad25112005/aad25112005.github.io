/* ════════════════════════════════════════════════
   THEME TOGGLE — Dark / Light mode
════════════════════════════════════════════════ */
const html        = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const STORAGE_KEY = 'portfolio-theme';

function applyTheme(theme) {
  html.setAttribute('data-theme', theme);
  localStorage.setItem(STORAGE_KEY, theme);
}

function getPreferredTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

applyTheme(getPreferredTheme());

themeToggle.addEventListener('click', () => {
  const current = html.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

// Sync with OS preference change
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
  if (!localStorage.getItem(STORAGE_KEY)) {
    applyTheme(e.matches ? 'dark' : 'light');
  }
});

/* ════════════════════════════════════════════════
   NAVBAR — scroll shadow & active link highlight
════════════════════════════════════════════════ */
const navWrapper = document.querySelector('.nav-wrapper');

window.addEventListener('scroll', () => {
  navWrapper.classList.toggle('scrolled', window.scrollY > 20);
  backToTop.classList.toggle('visible', window.scrollY > 400);
}, { passive: true });

/* ════════════════════════════════════════════════
   MOBILE NAV — hamburger menu
════════════════════════════════════════════════ */
const hamburger  = document.getElementById('hamburger');

// Inject mobile nav dynamically from desktop links
const mobileNav = document.createElement('div');
mobileNav.className = 'nav__mobile';
const desktopLinks = document.querySelectorAll('.nav__links a');
desktopLinks.forEach(link => {
  const a = document.createElement('a');
  a.href = link.href;
  a.textContent = link.textContent;
  mobileNav.appendChild(a);
});
document.querySelector('.nav-wrapper').appendChild(mobileNav);

hamburger.addEventListener('click', () => {
  const open = hamburger.classList.toggle('open');
  mobileNav.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', open);
});

// Close mobile nav on link click
mobileNav.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileNav.classList.remove('open');
  });
});

/* ════════════════════════════════════════════════
   BACK TO TOP
════════════════════════════════════════════════ */
const backToTop = document.getElementById('backToTop');
backToTop.addEventListener('click', e => {
  e.preventDefault();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ════════════════════════════════════════════════
   SCROLL REVEAL — IntersectionObserver
════════════════════════════════════════════════ */
function addRevealClass(selector, staggered = false) {
  document.querySelectorAll(selector).forEach((el, i) => {
    el.classList.add('reveal');
    if (staggered) el.style.transitionDelay = `${i * 80}ms`;
  });
}

addRevealClass('.skill-card', true);
addRevealClass('.project-card', true);
addRevealClass('.about__grid');
addRevealClass('.contact__grid');
addRevealClass('.section__title');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ════════════════════════════════════════════════
   SKILL BARS — animate width on reveal
════════════════════════════════════════════════ */
const skillBarObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.skill-bar__fill').forEach(bar => {
        bar.style.width = bar.dataset.width + '%';
      });
      skillBarObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

document.querySelectorAll('.skill-card').forEach(card => skillBarObserver.observe(card));

/* ════════════════════════════════════════════════
   PORTFOLIO FILTER
════════════════════════════════════════════════ */
const filterBtns   = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    // Update active state
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter;

    projectCards.forEach(card => {
      const match = filter === 'all' || card.dataset.category === filter;
      if (match) {
        card.classList.remove('hidden');
        // Re-trigger entrance animation
        card.style.animation = 'none';
        card.offsetHeight; // reflow
        card.style.animation = '';
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

/* ════════════════════════════════════════════════
   CONTACT FORM — validation & submission
════════════════════════════════════════════════ */
const form        = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

function setError(fieldId, errorId, message) {
  const field = document.getElementById(fieldId);
  const error = document.getElementById(errorId);
  if (message) {
    field.classList.add('error');
    error.textContent = message;
  } else {
    field.classList.remove('error');
    error.textContent = '';
  }
}

function validateForm(data) {
  let valid = true;

  if (!data.name.trim()) {
    setError('name', 'nameError', 'Name is required.');
    valid = false;
  } else {
    setError('name', 'nameError', '');
  }

  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!data.email.trim()) {
    setError('email', 'emailError', 'Email is required.');
    valid = false;
  } else if (!emailRe.test(data.email)) {
    setError('email', 'emailError', 'Please enter a valid email address.');
    valid = false;
  } else {
    setError('email', 'emailError', '');
  }

  if (!data.message.trim()) {
    setError('message', 'messageError', 'Message cannot be empty.');
    valid = false;
  } else {
    setError('message', 'messageError', '');
  }

  return valid;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const data = Object.fromEntries(new FormData(form));
  if (!validateForm(data)) return;

  const submitBtn  = form.querySelector('[type="submit"]');
  const btnText    = submitBtn.querySelector('.btn__text');
  const btnLoading = submitBtn.querySelector('.btn__loading');

  submitBtn.disabled = true;
  btnText.hidden     = true;
  btnLoading.hidden  = false;

  // Simulate async send (replace with a real fetch to your endpoint)
  await new Promise(r => setTimeout(r, 1500));

  form.reset();
  submitBtn.disabled = false;
  btnText.hidden     = false;
  btnLoading.hidden  = true;
  formSuccess.hidden = false;

  setTimeout(() => { formSuccess.hidden = true; }, 6000);
});

/* ════════════════════════════════════════════════
   FOOTER — current year
════════════════════════════════════════════════ */
document.getElementById('year').textContent = new Date().getFullYear();

/* ════════════════════════════════════════════════
   SMOOTH ACTIVE NAV LINK on scroll
════════════════════════════════════════════════ */
const sections   = document.querySelectorAll('section[id]');
const navLinks   = document.querySelectorAll('.nav__links a');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      navLinks.forEach(link => {
        link.classList.toggle('active-link', link.getAttribute('href') === `#${id}`);
      });
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });

sections.forEach(sec => sectionObserver.observe(sec));
