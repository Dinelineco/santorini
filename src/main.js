import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/* ?static kills all motion — QA captures and a safety hatch */
const params = new URLSearchParams(location.search);
const staticMode = params.has('static');
const reduced =
  staticMode || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* If motion is off, drop the pre-hide class so nothing can stay invisible. */
if (reduced) $$('.js-reveal').forEach((el) => el.classList.remove('js-reveal'));

/* ═══ NAV ══════════════════════════════════════════════════ */

const bar = $('.bar');

if (bar) {
  const onDark = bar.classList.contains('is-onDark');
  const trip = () => {
    // once past the hero the bar takes its solid state
    const past = window.scrollY > (onDark ? window.innerHeight * 0.72 : 24);
    bar.classList.toggle('is-stuck', past);
  };
  trip();
  window.addEventListener('scroll', trip, { passive: true });
}

/* ── fold-out menu ─────────────────────────────────────── */

const fold = $('.fold');
const burger = $('.burger');

if (fold && burger) {
  const items = $$('.fold__list a', fold);
  let lastFocus = null;

  const setFold = (open) => {
    fold.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
    burger.setAttribute('aria-expanded', String(open));
    fold.setAttribute('aria-hidden', String(!open));

    if (open) {
      lastFocus = document.activeElement;
      if (!reduced) {
        gsap.fromTo(
          items,
          { opacity: 0, y: 22 },
          {
            opacity: 1, y: 0, duration: 0.62, stagger: 0.055,
            ease: 'power3.out', delay: 0.24, overwrite: true,
          }
        );
      } else {
        gsap.set(items, { opacity: 1, y: 0 });
      }
      items[0]?.focus({ preventScroll: true });
    } else {
      lastFocus?.focus?.({ preventScroll: true });
    }
  };

  burger.addEventListener('click', (e) => {
    e.stopPropagation();
    setFold(!fold.classList.contains('is-open'));
  });

  fold.addEventListener('click', (e) => {
    if (e.target.closest('a')) setFold(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && fold.classList.contains('is-open')) setFold(false);
  });

  /* ?nav opens the fold on load — QA hook */
  if (params.has('nav')) setFold(true);
}

/* ═══ REVEALS ══════════════════════════════════════════════ */

/* Wrap every word in an overflow-hidden span so it can be masked up
   from behind its own baseline. Walks text nodes so inline <em> and
   its italic styling survive intact. */
function maskWords(el) {
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        if (!child.textContent.trim()) return;
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((tok) => {
          if (!tok) return;
          if (!tok.trim()) { frag.appendChild(document.createTextNode(tok)); return; }
          const outer = document.createElement('span');
          outer.className = 'w';
          const inner = document.createElement('i');
          inner.textContent = tok;
          outer.appendChild(inner);
          frag.appendChild(outer);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        walk(child);
      }
    });
  };
  walk(el);
  return $$('.w > i', el);
}

if (!reduced) {
  /* hero — runs immediately, no scroll trigger */
  const heroBits = $$('[data-hero]');
  const heroMask = $('[data-hero-mask]');
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  if (heroMask) {
    const words = maskWords(heroMask);
    gsap.set(heroMask, { opacity: 1 });
    tl.fromTo(
      words,
      { yPercent: 118 },
      { yPercent: 0, duration: 1.25, stagger: 0.055, ease: 'power4.out' },
      0.25
    );
  }
  if (heroBits.length) {
    tl.fromTo(
      heroBits,
      { opacity: 0, y: 26 },
      { opacity: 1, y: 0, duration: 1.05, stagger: 0.1, clearProps: 'transform' },
      0.45
    );
  }

  /* ── hero stage: crossfade + slow push in ─────────────── */
  const slides = $$('.hero__slide');
  const dots = $$('.hero__dots span');
  if (slides.length > 1) {
    const HOLD = 6.4;      // seconds a frame is held
    const FADE = 1.7;      // crossfade length

    // every frame drifts the whole time it is on screen
    slides.forEach((s) => {
      gsap.fromTo(
        s.querySelector('img'),
        { scale: 1.06 },
        { scale: 1.17, duration: (HOLD + FADE) * slides.length, ease: 'none', repeat: -1 }
      );
    });

    const loop = gsap.timeline({ repeat: -1 });
    slides.forEach((_, i) => {
      const next = (i + 1) % slides.length;
      loop
        .to(slides[next], { opacity: 1, duration: FADE, ease: 'power2.inOut' }, `+=${HOLD}`)
        .to(slides[i], { opacity: 0, duration: FADE, ease: 'power2.inOut' }, '<')
        .call(() => {
          dots.forEach((d, n) => d.classList.toggle('is-on', n === next));
        }, null, '<');
    });
  }

  /* hero copy lifts and fades as you scroll off it */
  const heroCopy = $('[data-hero-copy]');
  if (heroCopy) {
    gsap.to(heroCopy, {
      y: -70, opacity: 0, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 30%', scrub: true },
    });
  }

  /* section headings reveal word by word */
  $$('[data-mask]').forEach((el) => {
    const words = maskWords(el);
    gsap.fromTo(
      words,
      { yPercent: 118 },
      {
        yPercent: 0, duration: 1.05, stagger: 0.045, ease: 'power4.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      }
    );
  });

  /* images drift inside their frames as the page moves */
  $$('[data-para]').forEach((frame) => {
    const img = frame.querySelector('img');
    if (!img) return;
    gsap.fromTo(
      img,
      { yPercent: -5 },
      {
        yPercent: 5, ease: 'none',
        scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
      }
    );
  });

  /* generic scroll reveals */
  $$('[data-rise]').forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 34 },
      {
        opacity: 1, y: 0, duration: 1, ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: el, start: 'top 86%', once: true },
      }
    );
  });

  /* staggered groups — children of [data-stagger] */
  $$('[data-stagger]').forEach((group) => {
    const kids = [...group.children];
    if (!kids.length) return;
    gsap.fromTo(
      kids,
      { opacity: 0, y: 30 },
      {
        opacity: 1, y: 0, duration: 0.9, stagger: 0.085, ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: group, start: 'top 84%', once: true },
      }
    );
  });

  /* images that grow out of a clip */
  $$('[data-unveil]').forEach((el) => {
    gsap.fromTo(
      el,
      { clipPath: 'inset(18% 0 0 0)', scale: 1.06, opacity: 0 },
      {
        clipPath: 'inset(0% 0 0 0)', scale: 1, opacity: 1,
        duration: 1.35, ease: 'power3.out', clearProps: 'clipPath',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      }
    );
  });

  /* slow parallax drift on band backgrounds */
  $$('[data-drift]').forEach((el) => {
    gsap.fromTo(
      el,
      { yPercent: -7 },
      {
        yPercent: 7, ease: 'none',
        scrollTrigger: { trigger: el.closest('.band') || el, scrub: true },
      }
    );
  });
}

/* ═══ HORIZONTAL STRIP ═════════════════════════════════════
   Pin the section and drive the track sideways with vertical scroll.
   Touch devices keep the native snap-scroll carousel instead — pinned
   hijacking feels broken under a thumb. */

const strip = $('.strip');
const stripTrack = $('.strip__track');
const canPin = window.matchMedia('(min-width: 901px) and (pointer: fine)').matches;

if (strip && stripTrack && !reduced && canPin) {
  const view = $('.strip__view', strip);
  view.classList.add('is-pinned');   // hand scrolling over to ScrollTrigger

  const distance = () =>
    Math.max(0, stripTrack.scrollWidth - window.innerWidth + 32);

  gsap.to(stripTrack, {
    x: () => -distance(),
    ease: 'none',
    scrollTrigger: {
      trigger: strip,
      start: 'top top',
      end: () => '+=' + distance(),
      pin: true,
      scrub: 0.6,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });
}

/* ═══ ACCORDIONS (categories + FAQ) ════════════════════════ */

function accordion(triggerSel, { exclusive = true } = {}) {
  const triggers = $$(triggerSel);
  if (!triggers.length) return;

  const panelFor = (t) => document.getElementById(t.getAttribute('aria-controls'));

  const close = (t) => {
    const p = panelFor(t);
    if (!p) return;
    t.setAttribute('aria-expanded', 'false');
    if (reduced) { p.style.height = '0px'; return; }
    gsap.to(p, { height: 0, duration: 0.5, ease: 'power2.inOut' });
  };

  const open = (t) => {
    const p = panelFor(t);
    if (!p) return;
    t.setAttribute('aria-expanded', 'true');
    if (reduced) { p.style.height = 'auto'; return; }
    const inner = p.firstElementChild;
    gsap.to(p, {
      height: inner.offsetHeight,
      duration: 0.62,
      ease: 'power3.inOut',
      onComplete: () => { p.style.height = 'auto'; ScrollTrigger.refresh(); },
    });
    gsap.fromTo(
      inner,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out', delay: 0.08, clearProps: 'all' }
    );
  };

  triggers.forEach((t) => {
    t.addEventListener('click', () => {
      const isOpen = t.getAttribute('aria-expanded') === 'true';
      if (exclusive) triggers.forEach((o) => o !== t && close(o));
      isOpen ? close(t) : open(t);
    });
  });

  // whichever is marked open in the markup starts open
  triggers.forEach((t) => {
    const p = panelFor(t);
    if (!p) return;
    if (t.getAttribute('aria-expanded') === 'true') {
      p.style.height = 'auto';
    } else {
      p.style.height = '0px';
    }
  });
}

accordion('.cat', { exclusive: true });
accordion('.faq__q', { exclusive: false });

/* ═══ MENU CHIP NAV ════════════════════════════════════════ */

const chips = $$('.chip[data-goto]');
if (chips.length) {
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const target = document.getElementById(chip.dataset.goto);
      if (!target) return;
      const top = target.getBoundingClientRect().top + window.scrollY - 130;
      window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
    });
  });

  /* active chip follows the scroll position */
  const courses = chips
    .map((c) => document.getElementById(c.dataset.goto))
    .filter(Boolean);

  const mark = () => {
    const y = window.scrollY + 180;
    let active = courses[0];
    courses.forEach((c) => { if (c.offsetTop <= y) active = c; });
    chips.forEach((c) => c.classList.toggle('is-active', c.dataset.goto === active?.id));
  };
  mark();
  window.addEventListener('scroll', mark, { passive: true });
}

/* ═══ GALLERY LIGHTBOX ═════════════════════════════════════ */

const gal = $('.grid-gal');
const lb = $('.lb');

if (gal && lb) {
  const figures = $$('figure', gal);
  const lbImg = $('.lb__img', lb);
  const lbCap = $('.lb__cap', lb);
  let i = 0;

  const show = (n) => {
    i = (n + figures.length) % figures.length;
    const src = figures[i].querySelector('img');
    lbImg.src = src.src;
    lbImg.alt = src.alt;
    lbCap.textContent = figures[i].querySelector('figcaption')?.textContent || '';
    if (!reduced) {
      gsap.fromTo(lbImg, { opacity: 0, scale: 0.985 },
        { opacity: 1, scale: 1, duration: 0.5, ease: 'power2.out' });
    }
  };

  const openLb = (n) => {
    show(n);
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('nav-open');
    $('.lb__close', lb)?.focus({ preventScroll: true });
  };

  const closeLb = () => {
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('nav-open');
    figures[i]?.querySelector('img')?.focus?.({ preventScroll: true });
  };

  figures.forEach((f, n) => {
    f.setAttribute('tabindex', '0');
    f.setAttribute('role', 'button');
    f.addEventListener('click', () => openLb(n));
    f.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(n); }
    });
  });

  $('.lb__close', lb)?.addEventListener('click', closeLb);
  $('.lb__nav--prev', lb)?.addEventListener('click', () => show(i - 1));
  $('.lb__nav--next', lb)?.addEventListener('click', () => show(i + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });

  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === 'ArrowRight') show(i + 1);
  });
}

/* ═══ FORMS ════════════════════════════════════════════════ */
/* Front-end only. Wire the submit handler to the booking provider
   (Resy / OpenTable / SevenRooms) or a backend endpoint before launch. */

$$('form[data-demo]').forEach((form) => {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const ok = form.querySelector('.form__ok');
    if (!ok) return;
    ok.classList.add('is-on');
    ok.setAttribute('role', 'status');
    if (!reduced) {
      gsap.fromTo(ok, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' });
    }
    ok.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  });
});

/* ═══ TRIGGER POSITIONS ════════════════════════════════════
   Triggers cache their start/end against the layout at creation time.
   Web fonts and late images change that layout, which would leave the
   pin and every reveal firing at the wrong scroll position. */

if (!reduced) {
  window.addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

/* ═══ YEAR ═════════════════════════════════════════════════ */

$$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
