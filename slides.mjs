import { chromium } from 'playwright';
const b = await chromium.launch();

// ── slideshow crossfade ──
let p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://localhost:5183/', { waitUntil: 'networkidle' });
const read = () => p.evaluate(() => ({
  op: [...document.querySelectorAll('.hero__slide')].map(s => +getComputedStyle(s).opacity.slice(0,4)),
  scale: +new DOMMatrix(getComputedStyle(document.querySelector('.hero__slide img')).transform).a.toFixed(3),
  dot: [...document.querySelectorAll('.hero__dots span')].findIndex(d => d.classList.contains('is-on')),
}));
const t0 = await read();
await p.waitForTimeout(9000);
const t1 = await read();
await p.waitForTimeout(8500);
const t2 = await read();
console.log('t=0.0s ', JSON.stringify(t0));
console.log('t=9.0s ', JSON.stringify(t1));
console.log('t=17.5s', JSON.stringify(t2));
console.log('crossfaded:', t1.op[1] > 0.5 || t2.op[1] > 0.5 || t2.op[2] > 0.5 ? 'YES' : 'NO');
console.log('ken burns:', t1.scale > t0.scale ? 'YES' : 'NO');
console.log('dots follow:', t0.dot !== t1.dot || t1.dot !== t2.dot ? 'YES' : 'NO');
await p.close();

// ── reduced motion: strip must still be scrollable, nothing hidden ──
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
p = await ctx.newPage();
await p.goto('http://localhost:5183/', { waitUntil: 'networkidle' });
await p.waitForTimeout(700);
console.log('\nreduced motion:', JSON.stringify(await p.evaluate(() => {
  const v = document.querySelector('.strip__view');
  return {
    stripPinned: v.classList.contains('is-pinned'),
    stripScrollable: v.scrollWidth > v.clientWidth,
    headingsVisible: [...document.querySelectorAll('h1,h2')].every(h => getComputedStyle(h).opacity !== '0'),
    heroTextPresent: document.querySelector('.hero h1').textContent.trim().length > 10,
    slidesVisible: getComputedStyle(document.querySelector('.hero__slide')).opacity === '1',
  };
})));
await b.close();
