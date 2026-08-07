import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const errs = [];
p.on('pageerror', e => errs.push(e.message));
p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.goto('http://localhost:5183/', { waitUntil: 'networkidle' });
await p.evaluate(() => document.documentElement.style.scrollBehavior = 'auto');
await p.waitForTimeout(800);

// offsetTop is 0 once ScrollTrigger makes the pin-spacer the offset parent
const stripTop = await p.evaluate(() => Math.round(document.querySelector('.strip').getBoundingClientRect().top + window.scrollY));
const readX = () => p.evaluate(() => {
  const t = document.querySelector('.strip__track');
  const m = new DOMMatrix(getComputedStyle(t).transform);
  return { x: Math.round(m.m41), pinned: document.querySelector('.strip__view').classList.contains('is-pinned') };
});

const samples = [];
for (const off of [0, 460, 920, 1380, 1840, 2300]) {
  await p.evaluate(y => window.scrollTo(0, y), stripTop + off);
  await p.waitForTimeout(450);
  samples.push({ off, ...(await readX()) });
}
console.log('strip scroll → track x:');
samples.forEach(s => console.log(`  +${String(s.off).padStart(4)}px  x=${String(s.x).padStart(6)}  pinned=${s.pinned}`));

const moved = samples[samples.length - 1].x < samples[0].x - 200;
const trackW = await p.evaluate(() => document.querySelector('.strip__track').scrollWidth);
console.log('\ntrack width:', trackW, '| translated:', moved ? 'YES' : 'NO');
console.log('errors:', errs.length ? errs.slice(0,3) : 'none');
await b.close();
