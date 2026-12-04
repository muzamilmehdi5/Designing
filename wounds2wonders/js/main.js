/* Wounds2Wonders — interactions
   ------------------------------------------------------------------
   CONFIGURATION (see README.md):
   - FORM_ENDPOINT:       a form backend URL (e.g. Formspree "https://formspree.io/f/xxxx").
                          Used for the contact/booking form.
   - NEWSLETTER_ENDPOINT: your email provider's form URL (Mailchimp, Kit, Brevo, or a
                          Formspree form). Used for the newsletter / free guide form.
   - CONTACT_EMAIL:       fallback — if an endpoint is empty, the form opens the visitor's
                          email app with the message pre-filled, addressed here.
   Until at least one is set, forms explain that they are not connected yet.
*/
const CONFIG = {
  FORM_ENDPOINT: '',
  NEWSLETTER_ENDPOINT: '',
  CONTACT_EMAIL: '',
  INSTAGRAM_URL: 'https://www.instagram.com/wounds2wonders/',
};

document.documentElement.classList.add('js');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Year ---------- */
document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

/* ---------- Header state ---------- */
const header = document.querySelector('[data-header]');
const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

/* ---------- Mobile navigation ---------- */
const toggle = document.querySelector('[data-nav-toggle]');
const menu = document.querySelector('[data-nav-menu]');
const label = toggle.querySelector('.nav__toggle-label');

function setNav(open) {
  toggle.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('is-open', open);
  document.body.classList.toggle('nav-open', open);
  label.textContent = open ? 'Close' : 'Menu';
  if (open) menu.querySelector('a').focus();
}
toggle.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setNav(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.classList.contains('is-open')) { setNav(false); toggle.focus(); }
});
window.matchMedia('(min-width: 921px)').addEventListener('change', (e) => { if (e.matches) setNav(false); });

/* ---------- Active nav link ---------- */
const navLinks = [...document.querySelectorAll('.nav__list a')];
const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
if ('IntersectionObserver' in window) {
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((a) => a.setAttribute('aria-current', String(a.getAttribute('href') === `#${entry.target.id}`)));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => spy.observe(s));
}

/* ---------- Reveal on scroll ---------- */
const reveals = document.querySelectorAll('.reveal');
if (reduceMotion || !('IntersectionObserver' in window)) {
  reveals.forEach((el) => el.classList.add('is-in'));
} else {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  reveals.forEach((el) => io.observe(el));
}

/* ---------- Experiences: cursor-following preview (fine pointers only) ---------- */
const preview = document.querySelector('[data-exp-preview]');
const previewLabel = document.querySelector('[data-exp-preview-label]');
const tones = { blush: 'var(--blush-soft)', sage: 'var(--sage-soft)', cream: 'var(--sand)' };
if (preview && window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1081px)').matches && !reduceMotion) {
  let x = 0, y = 0, cx = 0, cy = 0, raf = null;
  const loop = () => {
    cx += (x - cx) * 0.16; cy += (y - cy) * 0.16;
    preview.style.transform = `translate3d(${cx + 40}px, ${cy - 140}px, 0) scale(${preview.classList.contains('is-on') ? 1 : 0.85})`;
    raf = requestAnimationFrame(loop);
  };
  document.querySelectorAll('[data-preview]').forEach((row) => {
    row.addEventListener('mouseenter', (e) => {
      previewLabel.textContent = `Photo · ${row.dataset.preview}`;
      preview.style.setProperty('--tone', tones[row.dataset.tone] || tones.blush);
      if (!preview.classList.contains('is-on')) { cx = e.clientX; cy = e.clientY; }
      preview.classList.add('is-on');
      if (!raf) raf = requestAnimationFrame(loop);
    });
    row.addEventListener('mouseleave', () => {
      preview.classList.remove('is-on');
      setTimeout(() => { if (!preview.classList.contains('is-on') && raf) { cancelAnimationFrame(raf); raf = null; } }, 400);
    });
  });
  window.addEventListener('mousemove', (e) => { x = e.clientX; y = e.clientY; }, { passive: true });
}

/* ---------- Pre-select interest when a CTA points at the form ---------- */
const interestSelect = document.getElementById('cf-interest');
document.querySelectorAll('[data-interest]').forEach((link) => {
  link.addEventListener('click', () => {
    const wanted = link.dataset.interest;
    const match = [...interestSelect.options].find((o) => o.text === wanted);
    if (match) interestSelect.value = match.value;
  });
});

/* ---------- Breathing exercise ---------- */
const breath = document.querySelector('[data-breath]');
if (breath) {
  const btn = breath.querySelector('[data-breath-toggle]');
  const cue = breath.querySelector('[data-breath-cue]');
  const circle = breath.querySelector('.breath__circle');
  const initialCue = cue.textContent;
  let timer = null, rounds = 0;

  const phase = (inhale) => {
    breath.classList.toggle('is-exhale', !inhale);
    circle.style.setProperty('--s', inhale ? 1 : 0.55);
    cue.textContent = inhale ? 'Breathe in… 2, 3, 4' : 'And slowly out… 3, 4, 5, 6';
    timer = setTimeout(() => {
      if (!inhale) rounds += 1;
      if (rounds >= 5) return stop('Five breaths. Notice how you feel.');
      phase(!inhale);
    }, inhale ? 4000 : 6000);
  };
  const stop = (msg) => {
    clearTimeout(timer); timer = null; rounds = 0;
    breath.classList.remove('is-exhale');
    circle.style.setProperty('--s', 0.55);
    cue.textContent = msg || initialCue;
    btn.textContent = 'Begin'; btn.setAttribute('aria-pressed', 'false');
  };
  btn.addEventListener('click', () => {
    if (timer) return stop();
    btn.textContent = 'Pause'; btn.setAttribute('aria-pressed', 'true');
    phase(true);
  });
}

/* ---------- Forms ---------- */
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

function setStatus(form, msg, error = false) {
  const el = form.querySelector('.form-status');
  el.textContent = msg;
  el.classList.toggle('is-error', error);
}

function validate(form) {
  let first = null;
  form.querySelectorAll('[required]').forEach((field) => {
    const ok = field.type === 'email' ? isEmail(field.value.trim()) : field.value.trim() !== '';
    field.setAttribute('aria-invalid', String(!ok));
    if (!ok && !first) first = field;
  });
  if (first) first.focus();
  return !first;
}

async function submitForm(form, endpoint, subject, successMsg) {
  if (form.querySelector('.hp').value) return; // spam trap
  if (!validate(form)) return setStatus(form, 'Please check the highlighted fields.', true);

  const data = Object.fromEntries(new FormData(form));
  delete data.company;

  if (endpoint) {
    const button = form.querySelector('[type="submit"]');
    button.disabled = true;
    setStatus(form, 'Sending…');
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...data, _subject: subject }),
      });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      setStatus(form, successMsg);
    } catch {
      setStatus(form, `Something went wrong sending this. Please try again, or message us on Instagram.`, true);
    } finally {
      button.disabled = false;
    }
    return;
  }

  if (CONFIG.CONTACT_EMAIL) {
    const body = Object.entries(data).map(([k, v]) => `${k}: ${v}`).join('\n');
    window.location.href = `mailto:${CONFIG.CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setStatus(form, 'Your email app should open with your message ready to send.');
    return;
  }

  setStatus(form, 'Online forms are being set up. For now, please send a message on Instagram: @wounds2wonders.', true);
}

const contactForm = document.querySelector('[data-form="contact"]');
contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  submitForm(contactForm, CONFIG.FORM_ENDPOINT, `Booking enquiry: ${contactForm.interest.value}`,
    'Thank you — your message is on its way. You’ll hear back soon.');
});

const newsletterForm = document.querySelector('[data-form="newsletter"]');
newsletterForm.addEventListener('submit', (e) => {
  e.preventDefault();
  submitForm(newsletterForm, CONFIG.NEWSLETTER_ENDPOINT, 'Free breathwork guide request',
    'Thank you — please check your inbox for the guide.');
});

document.querySelectorAll('form input, form textarea').forEach((f) =>
  f.addEventListener('input', () => f.removeAttribute('aria-invalid')));
