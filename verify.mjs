import { chromium } from 'playwright';

const pages = ['', 'menu.html', 'drinks.html', 'experiences.html', 'gallery.html', 'events.html', 'reserve.html'];
const widths = [1440, 768, 390];
const browser = await chromium.launch();
let fail = 0;

for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
  for (const p of pages) {
    const page = await ctx.newPage();
    const errs = [];
    page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
    const bad = [];
    page.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url().split('/').pop()); });

    await page.goto(`http://localhost:5183/${p}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    // force lazy images so we catch bad paths
    await page.evaluate(async () => {
      document.querySelectorAll('img[loading="lazy"]').forEach(i => i.loading = 'eager');
      await new Promise(r => setTimeout(r, 600));
    });
    // scroll the whole page so every ScrollTrigger reveal actually fires —
    // otherwise below-the-fold elements read as permanently invisible
    await page.evaluate(async () => {
      document.documentElement.style.scrollBehavior = 'auto';  // smooth scrolling defeats programmatic stepping
      const step = window.innerHeight * 0.7;
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise(r => setTimeout(r, 120));
      }
      window.scrollTo(0, 0);
      await new Promise(r => setTimeout(r, 400));
    });
    await page.waitForTimeout(500);

    const r = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      brokenImgs: [...document.images].filter(i => i.hasAttribute('src') && i.complete && i.naturalWidth === 0).map(i => i.getAttribute('src')),
      invisible: [...document.querySelectorAll('[data-rise],[data-hero],[data-stagger]>*,[data-unveil]')]
        .filter(e => getComputedStyle(e).opacity === '0').length,
      h1: document.querySelectorAll('h1').length,
      noAlt: [...document.images].filter(i => i.alt === null).length,
      emptyLinks: [...document.querySelectorAll('a')].filter(a => !a.textContent.trim() && !a.getAttribute('aria-label')).length,
      title: document.title,
    }));

    const issues = [];
    if (r.overflow > 1) issues.push(`H-OVERFLOW +${r.overflow}px`);
    if (r.brokenImgs.length) issues.push(`BROKEN IMG ${r.brokenImgs.join(',')}`);
    if (r.invisible) issues.push(`${r.invisible} INVISIBLE reveal el`);
    if (r.h1 !== 1) issues.push(`${r.h1} h1 tags`);
    if (r.emptyLinks) issues.push(`${r.emptyLinks} unlabelled links`);
    if (errs.length) issues.push(`CONSOLE: ${errs.slice(0,2).join(' | ')}`);
    if (bad.length) issues.push(`HTTP: ${[...new Set(bad)].slice(0,4).join(', ')}`);

    if (issues.length) { fail++; console.log(`✗ ${w}px ${p || 'index'} → ${issues.join(' ; ')}`); }
    else console.log(`✓ ${w}px ${p || 'index'}`);
    await page.close();
  }
  await ctx.close();
}
await browser.close();
console.log(fail ? `\n${fail} page/width combos with issues` : '\nAll clean');
