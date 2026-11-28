// ─────────────────────────────────────────────
// ДАНІ З GOOGLE MAPS — внесіть реальні значення.
// Поки rating/count порожні, блоки з рейтингом на сайті приховані.
// ─────────────────────────────────────────────
const GOOGLE = {
  rating: null,   // наприклад: 5.0
  count: null,    // наприклад: 87
  url: 'https://maps.app.goo.gl/RYxUWFTHyx1GFHV76?g_st=ac'
};

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// INTRO
window.addEventListener('load', () => {
  setTimeout(() => document.getElementById('loader')?.classList.add('hidden'), reduceMotion ? 0 : 900);
});

// GOOGLE RATING
(function () {
  if (!GOOGLE.rating || !GOOGLE.count) return;
  const score = Number(GOOGLE.rating).toFixed(1).replace('.', ',');
  const fact = document.getElementById('factGoogle');
  if (fact) {
    document.getElementById('factGoogleScore').textContent = score;
    document.getElementById('factGoogleLabel').textContent = 'на Google Maps · ' + GOOGLE.count + ' відгуків';
    fact.hidden = false;
  }
  const box = document.getElementById('googleRating');
  if (box) {
    document.getElementById('googleScore').textContent = score;
    const meta = document.getElementById('googleMeta');
    meta.textContent = GOOGLE.count + ' відгуків · ';
    const a = document.createElement('a');
    a.href = GOOGLE.url; a.target = '_blank'; a.rel = 'noopener';
    a.textContent = 'Google Maps';
    meta.appendChild(a);
    box.hidden = false;
  }
})();

// MOBILE NAV
const nav = document.getElementById('nav');
const menuToggle = document.querySelector('.menu-toggle');
if (nav && menuToggle) {
  const closeMenu = () => {
    nav.classList.remove('menu-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Відкрити меню');
  };
  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Відкрити меню' : 'Закрити меню');
    nav.classList.toggle('menu-open', !isOpen);
    if (!isOpen) nav.querySelector('.nav-links a')?.focus();
  });
  nav.querySelectorAll('.nav-links a').forEach(l => l.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menuToggle.focus();
    }
  });
  document.addEventListener('click', e => { if (!nav.contains(e.target)) closeMenu(); });
  window.addEventListener('resize', () => { if (window.innerWidth > 900) closeMenu(); });
}

// SCROLL: nav state + hide on scroll down + light parallax
const parallaxEls = [...document.querySelectorAll('[data-parallax]')];
let lastY = window.scrollY;
let ticking = false;

function onScroll() {
  const y = window.scrollY;
  nav.classList.toggle('scrolled', y > 40);
  const menuOpen = nav.classList.contains('menu-open');
  nav.classList.toggle('hide', !menuOpen && y > lastY && y > 400);
  lastY = y;

  if (!reduceMotion) {
    const vh = window.innerHeight;
    parallaxEls.forEach(el => {
      const rect = el.parentElement.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > vh) return;
      const speed = parseFloat(el.dataset.parallax) || 0.1;
      el.style.transform = 'translate3d(0,' + (-rect.top * speed).toFixed(1) + 'px,0)';
    });
  }
  ticking = false;
}
window.addEventListener('scroll', () => {
  if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
}, { passive: true });
onScroll();

// REVEAL ON SCROLL
const revealTargets = document.querySelectorAll('.reveal, .reveal-img');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
  revealTargets.forEach(el => io.observe(el));
} else {
  revealTargets.forEach(el => el.classList.add('visible'));
}

// COUNT-UP (стаж)
document.querySelectorAll('[data-count]').forEach(el => {
  const target = parseInt(el.dataset.count, 10);
  if (!target || reduceMotion) return;
  el.textContent = '0';
  const run = () => {
    const start = performance.now();
    const dur = 1800;
    const tick = now => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  setTimeout(run, 1900);
});

// TYPE BUTTONS
function selectType(btn) {
  document.querySelectorAll('.type-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

// FORM SUBMIT
function submitForm() {
  const nameEl = document.getElementById('name');
  const phoneEl = document.getElementById('phone');
  const name = nameEl.value.trim();
  const phone = phoneEl.value.trim();
  nameEl.style.borderBottomColor = name ? '' : '#e05a5a';
  phoneEl.style.borderBottomColor = phone ? '' : '#e05a5a';
  if (!name || !phone) return;

  const type = document.querySelector('.type-btn.active')?.textContent.trim() || 'Не обрано';
  const service = document.getElementById('service').value || 'Не обрано';
  const date = document.getElementById('date').value || 'Не обрана';
  const message = document.getElementById('message').value.trim() || '—';

  const text = 'Тип звернення: ' + type + '\n' +
    'Ім’я: ' + name + '\n' +
    'Телефон: ' + phone + '\n' +
    'Послуга: ' + service + '\n' +
    'Бажана дата: ' + date + '\n' +
    'Опис: ' + message;
  const subject = encodeURIComponent('Заявка на консультацію — ' + name);
  const body = encodeURIComponent(text);
  window.location.href = `mailto:inna-berezhnaya@ukr.net?subject=${subject}&body=${body}`;
  document.getElementById('formSuccess').classList.add('show');
}

// FAQ
function toggleFaq(el) {
  const item = el.parentElement;
  const wasOpen = item.classList.contains('open');
  document.querySelectorAll('.faq-item').forEach(i => {
    i.classList.remove('open');
    i.querySelector('.faq-question')?.setAttribute('aria-expanded', 'false');
  });
  if (!wasOpen) {
    item.classList.add('open');
    el.setAttribute('aria-expanded', 'true');
  }
}

// DATE MIN
const dateInput = document.getElementById('date');
if (dateInput) {
  const now = new Date();
  const today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
  dateInput.setAttribute('min', today);
}
