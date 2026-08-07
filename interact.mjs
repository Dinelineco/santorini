import { chromium } from 'playwright';
const b = await chromium.launch();
const out = [];

// ── mobile fold-out nav ──
let p = await b.newPage({ viewport: { width: 390, height: 844 } });
await p.goto('http://localhost:5183/');
await p.click('.burger');
await p.waitForTimeout(1600);   // stagger runs ~1.2s
out.push(['fold opens', await p.evaluate(() => {
  const f = document.querySelector('.fold');
  const links = [...document.querySelectorAll('.fold__list a')];
  return f.classList.contains('is-open')
      && getComputedStyle(f).clipPath === 'inset(0px)'
      && links.every(a => parseFloat(getComputedStyle(a).opacity) > 0.98)
      && document.body.classList.contains('nav-open');
})]);
await p.keyboard.press('Escape');
await p.waitForTimeout(800);
out.push(['esc closes fold', await p.evaluate(() => !document.querySelector('.fold').classList.contains('is-open'))]);
await p.close();

// ── accordion ──
p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://localhost:5183/');
const cats = await p.$$('.cat');
await cats[1].click();
await p.waitForTimeout(900);
out.push(['accordion opens #2 and closes #1', await p.evaluate(() => {
  const t = [...document.querySelectorAll('.cat')];
  const h = id => document.getElementById(id).getBoundingClientRect().height;
  return t[1].getAttribute('aria-expanded') === 'true'
      && t[0].getAttribute('aria-expanded') === 'false'
      && h('cat-2') > 100 && h('cat-1') < 5;
})]);
// FAQ is non-exclusive
await p.evaluate(() => document.querySelector('#q1').scrollIntoView());
const faqs = await p.$$('.faq__q');
await faqs[0].click(); await faqs[1].click();
await p.waitForTimeout(900);
out.push(['faq allows two open', await p.evaluate(() => {
  const q = [...document.querySelectorAll('.faq__q')];
  return q[0].getAttribute('aria-expanded') === 'true' && q[1].getAttribute('aria-expanded') === 'true'
      && document.getElementById('q1').getBoundingClientRect().height > 20;
})]);
await p.close();

// ── gallery lightbox ──
p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://localhost:5183/gallery.html');
await p.click('.grid-gal figure:nth-child(3)');
await p.waitForTimeout(700);
out.push(['lightbox opens with right image', await p.evaluate(() => {
  const lb = document.querySelector('.lb');
  return lb.classList.contains('is-open') && /prawns/.test(document.querySelector('.lb__img').src);
})]);
await p.keyboard.press('ArrowRight');
await p.waitForTimeout(500);
out.push(['arrow advances', await p.evaluate(() => /beach-club/.test(document.querySelector('.lb__img').src))]);
await p.keyboard.press('Escape');
await p.waitForTimeout(500);
out.push(['esc closes lightbox', await p.evaluate(() => !document.querySelector('.lb').classList.contains('is-open'))]);
await p.close();

// ── forms ──
p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://localhost:5183/reserve.html');
await p.fill('input[name=name]', 'Test');
await p.click('button[type=submit]');
await p.waitForTimeout(800);
out.push(['reserve form shows success', await p.evaluate(() => document.querySelector('.form__ok').classList.contains('is-on'))]);
await p.close();

// ── menu chip scrollspy ──
p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://localhost:5183/menu.html');
await p.evaluate(() => document.documentElement.style.scrollBehavior = 'auto');
await p.click('.chip[data-goto=makaronades]');
await p.waitForTimeout(900);
out.push(['chip jumps + marks active', await p.evaluate(() =>
  document.querySelector('.chip[data-goto=makaronades]').classList.contains('is-active')
  && Math.abs(document.getElementById('makaronades').getBoundingClientRect().top - 130) < 60)]);
await p.close();

await b.close();
let bad = 0;
for (const [n, ok] of out) { if (!ok) bad++; console.log((ok ? '✓ ' : '✗ ') + n); }
console.log(bad ? `\n${bad} failing` : '\nAll interactions pass');
